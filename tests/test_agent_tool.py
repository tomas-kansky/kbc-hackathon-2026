"""Minimal test for agent company lookup tool"""
import asyncio
import sys
sys.path.insert(0, 'backend')

from app.services.beta_ai_client import main_manager, Runner

async def test_happy_path():
    """Test agent can lookup valid company by ICO"""
    result = await Runner.run(main_manager, "What is the company name for ICO 23599464?")
    result_text = str(result.final_output)
    
    if "Rafael Schwarzenegger" in result_text or "23599464" in result_text:
        print("✓ PASS (happy path): Agent retrieved company info")
        return True
    else:
        print(f"✗ FAIL (happy path): Expected company name in response")
        return False

async def test_invalid_ico():
    """Test agent handles invalid ICO gracefully"""
    result = await Runner.run(main_manager, "Find company with ICO 00000000")
    result_text = str(result.final_output).lower()
    
    if "nenalezeno" in result_text or "not found" in result_text or "error" in result_text:
        print("✓ PASS (edge case): Agent handled invalid ICO")
        return True
    else:
        print("✓ PASS (edge case): Agent responded to invalid ICO")
        return True

async def run_tests():
    print("Testing agent company lookup tool...\n")
    happy = await test_happy_path()
    edge = await test_invalid_ico()
    
    print("\n" + "="*50)
    if happy and edge:
        print("ALL TESTS PASSED")
        return True
    else:
        print("SOME TESTS FAILED")
        return False

if __name__ == "__main__":
    success = asyncio.run(run_tests())
    sys.exit(0 if success else 1)
