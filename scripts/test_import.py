import sys, traceback, os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
try:
    import importlib
    m = importlib.import_module('myrestaurantapp.models')
    print('Imported myrestaurantapp.models OK')
    print('attrs:', sorted([n for n in dir(m) if not n.startswith('__')]) )
except Exception:
    traceback.print_exc()
