"""
urls.py - Routes de l'application restaurant
"""
from django.urls import path
from . import views

urlpatterns = [
    # Auth
    path('api/auth/login', views.login_api, name='api_login'),
    path('api/auth/logout', views.logout_api, name='api_logout'),
    path('api/auth/me', views.me_api, name='api_me'),

    # Dashboard (frontend expects separate endpoints)
    path('api/dashboard/kpis', views.dashboard_kpis_api, name='dashboard_kpis'),
    path('api/dashboard/recent-orders', views.dashboard_recent_api, name='dashboard_recent'),
    path('api/dashboard/top-products', views.dashboard_top_api, name='dashboard_top'),

    # Orders
    path('api/orders', views.orders_api, name='orders'),
    path('api/orders/<int:order_id>', views.order_detail_api, name='order_detail'),

    # Menu / produits
    path('api/menu', views.menu_api, name='menu'),
    path('api/menu/<int:produit_id>', views.menu_detail_api, name='menu_detail'),

    # Inventory
    path('api/inventory', views.inventory_api, name='inventory'),
    path('api/inventory/<int:ingredient_id>/history', views.inventory_history_api, name='inventory_history'),

    # Employees
    path('api/employees', views.employees_api, name='employees'),

    # Recipes
    path('api/recipes', views.recipes_api, name='recipes'),

    # Reservations / Public menu
    path('api/reserve', views.reservation_api, name='reserve'),
    path('api/carte', views.carte_api, name='carte'),
]