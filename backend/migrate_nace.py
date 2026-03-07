<<<<<<< HEAD
﻿from app.db.database import get_company_context, save_company_context
from app.utils.nace import get_nace_description

ctx = get_company_context('default')
if ctx:
    changed = False
    new_activities = []
    old_to_new_desc = {}

    for act in ctx.get('activities', []):
        code = act.get('code')
        old_desc = act.get('description')
        new_desc = get_nace_description(code)
        
        if old_desc != new_desc:
            print(f'Updating {code}: {old_desc} -> {new_desc}')
            old_to_new_desc[old_desc] = new_desc
            act['description'] = new_desc
            changed = True
        new_activities.append(act)
    
    if changed:
        ctx['activities'] = new_activities
        new_selected = []
        for s in ctx.get('selected_activities', []):
            if s in old_to_new_desc:
                new_selected.append(old_to_new_desc[s])
            else:
                new_selected.append(s)
        ctx['selected_activities'] = new_selected
        
        new_main_services = []
        for s in ctx.get('main_services', []):
            if s in old_to_new_desc:
                new_main_services.append(old_to_new_desc[s])
            else:
                new_main_services.append(s)
        ctx['main_services'] = new_main_services

        save_company_context('default', ctx)
        print('Database updated successfully')
    else:
        print('No changes needed')
else:
    print('No context found to update')
=======
from app.db.database import get_company_context, save_company_context
from app.utils.nace import get_nace_description

def migrate_db():
    ctx = get_company_context('default')
    if ctx:
        changed = False
        new_activities = []
        old_to_new_desc = {}

        for act in ctx.get('activities', []):
            code = act.get('code')
            old_desc = act.get('description')
            new_desc = get_nace_description(code)
            
            if old_desc != new_desc:
                print(f'Updating {code}: {old_desc} -> {new_desc}')
                old_to_new_desc[old_desc] = new_desc
                act['description'] = new_desc
                changed = True
            new_activities.append(act)
        
        if changed:
            ctx['activities'] = new_activities
            new_selected = []
            for s in ctx.get('selected_activities', []):
                if s in old_to_new_desc:
                    new_selected.append(old_to_new_desc[s])
                else:
                    new_selected.append(s)
            ctx['selected_activities'] = new_selected
            
            new_main_services = []
            for s in ctx.get('main_services', []):
                if s in old_to_new_desc:
                    new_main_services.append(old_to_new_desc[s])
                else:
                    new_main_services.append(s)
            ctx['main_services'] = new_main_services

            save_company_context('default', ctx)
            print('Database updated successfully')
        else:
            print('No changes needed')
    else:
        print('No context found to update')

if __name__ == '__main__':
    migrate_db()
>>>>>>> origin/main
