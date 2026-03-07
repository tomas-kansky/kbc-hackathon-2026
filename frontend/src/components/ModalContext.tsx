import React, { createContext, useContext, useState, ReactNode } from 'react';

type ModalType = 'info' | 'error' | 'success' | 'confirm';

interface ModalOptions {
  title: string;
  message: string | ReactNode;
  type?: ModalType;
  onConfirm?: () => void;
  confirmText?: string;
  cancelText?: string;
  maxWidth?: string;
}

interface ModalContextType {
  showModal: (options: ModalOptions) => void;
  hideModal: () => void;
}

const ModalContext = createContext<ModalContextType | undefined>(undefined);

export const useModal = () => {
  const context = useContext(ModalContext);
  if (!context) {
    throw new Error('useModal must be used within a ModalProvider');
  }
  return context;
};

export const ModalProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [modalOptions, setModalOptions] = useState<ModalOptions>({ title: '', message: '' });

  const showModal = (options: ModalOptions) => {
    setModalOptions(options);
    setIsOpen(true);
  };

  const hideModal = () => {
    setIsOpen(false);
  };

  const handleConfirm = () => {
    if (modalOptions.onConfirm) {
      modalOptions.onConfirm();
    }
    hideModal();
  };

  return (
    <ModalContext.Provider value={{ showModal, hideModal }}>
      {children}
      {isOpen && (
        <div className="modal-overlay" onClick={hideModal}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={modalOptions.maxWidth ? { maxWidth: modalOptions.maxWidth } : {}}>
            <div className={`modal-header ${modalOptions.type || 'info'}`}>
              <h3>{modalOptions.title}</h3>
              <button className="close-button" onClick={hideModal}>&times;</button>
            </div>
            <div className="modal-body" style={{ maxHeight: '60vh', overflowY: 'auto' }}>
              {typeof modalOptions.message === 'string' ? <p>{modalOptions.message}</p> : modalOptions.message}
            </div>
            <div className="modal-footer">
              {modalOptions.type === 'confirm' && (
                <button className="btn-secondary" onClick={hideModal}>
                  {modalOptions.cancelText || 'Zrušit'}
                </button>
              )}
              <button
                className={`btn-primary ${modalOptions.type === 'error' ? 'btn-danger' : ''}`}
                onClick={handleConfirm}
              >
                {modalOptions.confirmText || 'OK'}
              </button>
            </div>
          </div>
        </div>
      )}
    </ModalContext.Provider>
  );
};
