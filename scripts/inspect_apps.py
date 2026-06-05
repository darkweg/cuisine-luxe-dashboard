import os
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'restaurant.settings')
import django
from django.apps import apps
import sys
import os
print('cwd=', os.getcwd())
print('sys.path[0]=', sys.path[0])
print('sys.path[:5]=', sys.path[:5])
# Ensure project root is on sys.path so 'restaurant' package can be imported
project_root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if project_root not in sys.path:
    sys.path.insert(0, project_root)
print('inserted project_root=', project_root)

try:
    django.setup()
    print('App configs and their model keys:')
    for cfg in apps.get_app_configs():
        print('-', cfg.label, 'models:', list(cfg.models.keys()))
    cfg = apps.get_app_config('myrestaurantapp')
    print('\nmyrestaurantapp models keys:', list(cfg.models.keys()))
    for name, model in cfg.models.items():
        print(name, '->', model)
except Exception as e:
    print('ERROR:', type(e).__name__, e)
