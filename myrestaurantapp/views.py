from django.shortcuts import render

# Create your views here.
"""
views.py - Module Authentification
Gère : login, logout, redirect selon le rôle
"""
from django.shortcuts import render, redirect
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.decorators import login_required
from django.contrib import messages
"""
views.py - API REST complète pour cuisine-luxe-dashboard
Correspond exactement aux routes React :
  /login          → login_api
  /dashboard      → dashboard_api
  /orders         → orders_api
  /menu           → menu_api
  /inventory      → inventory_api
  /employees      → employees_api
  /recipes        → recipes_api
  /reserve        → reservation_api
  /order          → pickup_order_api
"""

from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.decorators import login_required
from django.db.models import Sum, Count, Q
from django.utils import timezone
from datetime import datetime, timedelta
import json

from .models import (
    User, Client, Table, Reservation,
    Employe, Poste, Affectation,
    Produit, Ingredient, Composition_Produit,
    Stock, Variation_Stock,
    Commande, Ligne_Commande, Facture,
    Vehicule, Deplacement, Livraison,
    Fournisseur, Approvisionnement,
    Equipement, Maintenance, Action_Marketing
)


# ─────────────────────────────────────────────
#  HELPERS
# ─────────────────────────────────────────────

def json_response(data, status=200):
    return JsonResponse(data, status=status, safe=False)

def error_response(message, status=400):
    return JsonResponse({'error': message}, status=status)

def require_auth(view_func):
    """Décorateur : retourne 401 JSON si non connecté."""
    def wrapper(request, *args, **kwargs):
        if not request.user.is_authenticated:
            return JsonResponse({'error': 'Non authentifié'}, status=401)
        return view_func(request, *args, **kwargs)
    wrapper.__name__ = view_func.__name__
    return wrapper

def require_roles(*roles):
    """Décorateur : retourne 403 JSON si rôle non autorisé."""
    def decorator(view_func):
        def wrapper(request, *args, **kwargs):
            if not request.user.is_authenticated:
                return JsonResponse({'error': 'Non authentifié'}, status=401)
            if request.user.role not in roles and request.user.role != 'admin':
                return JsonResponse({'error': 'Accès refusé'}, status=403)
            return view_func(request, *args, **kwargs)
        wrapper.__name__ = view_func.__name__
        return wrapper
    return decorator


# ─────────────────────────────────────────────
#  MODULE AUTH  →  /api/login  /api/logout  /api/me
# ─────────────────────────────────────────────

@csrf_exempt
@require_http_methods(["POST"])
def login_api(request):
    """
    POST /api/login
    Body: { "username": "...", "password": "..." }
    Retourne: { user: { id, username, full_name, role } }
    Correspond à : src/routes/login.tsx (mock-auth → vrai auth)
    """
    try:
        data = json.loads(request.body)
        username = data.get('username', '').strip()
        password = data.get('password', '').strip()
    except (json.JSONDecodeError, AttributeError):
        return error_response("JSON invalide")

    if not username or not password:
        return error_response("Username et password requis")

    user = authenticate(request, username=username, password=password)
    if user is None:
        return error_response("Identifiants incorrects", status=401)

    login(request, user)
    return json_response({
        'user': {
            'id':        user.id,
            'username':  user.username,
            'full_name': user.get_full_name(),
            'role':      user.role,
            'email':     user.email,
        }
    })


@csrf_exempt
@require_http_methods(["POST"])
def logout_api(request):
    """POST /api/logout"""
    logout(request)
    return json_response({'message': 'Déconnecté'})


@require_auth
@require_http_methods(["GET"])
def me_api(request):
    """
    GET /api/me
    Retourne les infos de l'utilisateur connecté.
    Utilisé par mock-auth.tsx → AuthProvider pour hydrater le contexte.
    """
    user = request.user
    return json_response({
        'id':        user.id,
        'username':  user.username,
        'full_name': user.get_full_name(),
        'role':      user.role,
        'email':     user.email,
    })


# ─────────────────────────────────────────────
#  MODULE DASHBOARD  →  /api/dashboard
#  Correspond à : _app.dashboard.tsx
#  KPI cards : CA mensuel, nb commandes, top produits, dépenses
# ─────────────────────────────────────────────

@require_auth
@require_roles('admin', 'directeur', 'comptable')
@require_http_methods(["GET"])
def dashboard_api(request):
    """GET /api/dashboard — KPIs pour les cards React"""
    now = timezone.now()
    debut_mois = now.replace(day=1, hour=0, minute=0, second=0)

    # Chiffre d'affaires du mois
    ca_mois = Commande.objects.filter(
        date__gte=debut_mois
    ).aggregate(total=Sum('montant_total'))['total'] or 0

    # Nombre de commandes du mois
    nb_commandes = Commande.objects.filter(date__gte=debut_mois).count()

    # Top 5 produits vendus
    top_produits = (
        Ligne_Commande.objects
        .values('produit__nom')
        .annotate(total_vendu=Sum('quantite'))
        .order_by('-total_vendu')[:5]
    )

    # Dépenses approvisionnement du mois
    depenses_appro = Approvisionnement.objects.filter(
        date__gte=debut_mois.date()
    ).aggregate(
        total=Sum(models_expr('quantite * prix_unitaire'))
    )['total'] or 0

    # Commandes récentes (10 dernières)
    commandes_recentes = list(
        Commande.objects.select_related('client')
        .order_by('-date')[:10]
        .values(
            'id', 'date', 'type', 'montant_total',
            'mode_de_paiement',
            'client__nom', 'client__prenom'
        )
    )
    # Formater les dates en string
    for c in commandes_recentes:
        c['date'] = c['date'].strftime('%Y-%m-%d %H:%M') if c['date'] else None

    # Alertes stock critique
    stocks_critiques = Stock.objects.filter(
        quantite_actuelle__lte=models_expr_f('seuil_alerte')
    ).count()

    return json_response({
        'kpis': {
            'ca_mois':        ca_mois,
            'nb_commandes':   nb_commandes,
            'depenses_appro': depenses_appro,
            'stocks_critiques': stocks_critiques,
        },
        'top_produits':       list(top_produits),
        'commandes_recentes': commandes_recentes,
    })


@require_auth
@require_http_methods(["GET"])
def dashboard_kpis_api(request):
    """GET /api/dashboard/kpis — KPI numbers only"""
    now = timezone.now()
    debut_mois = now.replace(day=1, hour=0, minute=0, second=0)
    ca_mois = Commande.objects.filter(date__gte=debut_mois).aggregate(total=Sum('montant_total'))['total'] or 0
    nb_commandes = Commande.objects.filter(date__gte=debut_mois).count()
    depenses_appro = Approvisionnement.objects.filter(date__gte=debut_mois.date()).aggregate(total=Sum(models_expr('quantite * prix_unitaire')))['total'] or 0
    stocks_critiques = Stock.objects.filter(quantite_actuelle__lte=models_expr_f('seuil_alerte')).count()
    return json_response({
        'ca_mois': ca_mois,
        'nb_commandes': nb_commandes,
        'depenses_appro': depenses_appro,
        'stocks_critiques': stocks_critiques,
    })


@require_auth
@require_http_methods(["GET"])
def dashboard_recent_api(request):
    """GET /api/dashboard/recent-orders — recent orders list"""
    commandes_recentes = list(
        Commande.objects.select_related('client')
        .order_by('-date')[:10]
        .values(
            'id', 'date', 'type', 'montant_total', 'mode_de_paiement', 'client__nom', 'client__prenom'
        )
    )
    for c in commandes_recentes:
        c['date'] = c['date'].strftime('%Y-%m-%d %H:%M') if c['date'] else None
    return json_response(commandes_recentes)


@require_auth
@require_http_methods(["GET"])
def dashboard_top_api(request):
    """GET /api/dashboard/top-products — top products list"""
    top_produits = (
        Ligne_Commande.objects
        .values('produit__nom')
        .annotate(total_vendu=Sum('quantite'))
        .order_by('-total_vendu')[:5]
    )
    return json_response(list(top_produits))


# ─────────────────────────────────────────────
#  MODULE COMMANDES  →  /api/orders
#  Correspond à : _app.orders.tsx
#  Liste filtrée + détail + création + statut
# ─────────────────────────────────────────────

@require_auth
@require_http_methods(["GET", "POST"])
@csrf_exempt
def orders_api(request):
    """
    GET  /api/orders          → liste des commandes (filtrées)
    POST /api/orders          → créer une commande
    Query params GET : type=Sur place|À livrer|À emporter
    """
    if request.method == 'GET':
        qs = Commande.objects.select_related('client').order_by('-date')

        # Filtre par type (correspond aux tabs React : All / Sur place / Livraison)
        type_filtre = request.GET.get('type')
        if type_filtre:
            qs = qs.filter(type=type_filtre)

        commandes = []
        for c in qs:
            lignes = Ligne_Commande.objects.filter(
                commande=c
            ).select_related('produit').values(
                'produit__nom', 'quantite', 'prix_unitaire'
            )
            commandes.append({
                'id':              c.id,
                'client':          str(c.client),
                'date':            c.date.strftime('%Y-%m-%d %H:%M'),
                'type':            c.type,
                'montant_total':   c.montant_total,
                'mode_paiement':   c.mode_de_paiement,
                'lignes':          list(lignes),
            })
        return json_response(commandes)

    if request.method == 'POST':
        try:
            data = json.loads(request.body)
        except json.JSONDecodeError:
            return error_response("JSON invalide")

        try:
            client = Client.objects.get(pk=data['id_client'])
        except Client.DoesNotExist:
            return error_response("Client introuvable")

        commande = Commande.objects.create(
            client=client,
            date=timezone.now(),
            type=data.get('type', 'Sur place'),
            montant_total=0,
            mode_de_paiement=data.get('mode_de_paiement', 'Espèces'),
        )

        total = 0
        for ligne in data.get('lignes', []):
            try:
                produit = Produit.objects.get(pk=ligne['id_produit'])
                qte = ligne.get('quantite', 1)
                prix = ligne.get('prix_unitaire', produit.prix)
                Ligne_Commande.objects.create(
                    commande=commande,
                    produit=produit,
                    quantite=qte,
                    prix_unitaire=prix,
                )
                total += qte * prix
            except Produit.DoesNotExist:
                continue

        commande.montant_total = int(total)
        commande.save()

        # Générer la facture automatiquement
        Facture.objects.create(
            date=timezone.now().date(),
            montant=commande.montant_total,
            type='Facture Client',
        )

        return json_response({'id': commande.id, 'montant_total': commande.montant_total}, status=201)


@require_auth
@require_http_methods(["GET", "DELETE"])
@csrf_exempt
def order_detail_api(request, order_id):
    """
    GET    /api/orders/<id>  → détail d'une commande (side panel React)
    DELETE /api/orders/<id>  → supprimer
    """
    try:
        commande = Commande.objects.select_related('client').get(pk=order_id)
    except Commande.DoesNotExist:
        return error_response("Commande introuvable", status=404)

    if request.method == 'GET':
        lignes = list(
            Ligne_Commande.objects.filter(commande=commande)
            .select_related('produit')
            .values('produit__id', 'produit__nom', 'quantite', 'prix_unitaire')
        )
        livraison = None
        try:
            liv = commande.livraison
            livraison = {
                'id': liv.id,
                'destination': liv.deplacement.destination if liv.deplacement else None,
                'chauffeur': str(liv.deplacement.chauffeur) if liv.deplacement and liv.deplacement.chauffeur else None,
            }
        except Exception:
            pass

        return json_response({
            'id':            commande.id,
            'client':        str(commande.client),
            'date':          commande.date.strftime('%Y-%m-%d %H:%M'),
            'type':          commande.type,
            'montant_total': commande.montant_total,
            'mode_paiement': commande.mode_de_paiement,
            'lignes':        lignes,
            'livraison':     livraison,
        })

    if request.method == 'DELETE':
        commande.delete()
        return json_response({'message': 'Supprimée'})


# ─────────────────────────────────────────────
#  MODULE MENU  →  /api/menu
#  Correspond à : _app.menu.tsx
#  CRUD produits + catégories
# ─────────────────────────────────────────────

@require_auth
@require_http_methods(["GET", "POST"])
@csrf_exempt
def menu_api(request):
    """
    GET  /api/menu   → catalogue complet (avec tabs catégories)
    POST /api/menu   → ajouter un plat
    """
    if request.method == 'GET':
        produits = Produit.objects.select_related('createur').all()
        # Filtre par catégorie si query param
        cat = request.GET.get('categorie')
        if cat:
            produits = produits.filter(description__icontains=cat)

        data = []
        for p in produits:
            ingredients = list(
                Composition_Produit.objects.filter(produit=p)
                .select_related('ingredient')
                .values('ingredient__nom', 'quantite_utilisee', 'ingredient__unite_de_mesure')
            )
            data.append({
                'id':              p.id,
                'nom':             p.nom,
                'description':     p.description,
                'duree_cuisson':   p.duree_cuisson,
                'nombre_personnes': p.nombre_personnes,
                'prix':            p.prix,
                'createur':        str(p.createur) if p.createur else None,
                'ingredients':     ingredients,
            })
        return json_response(data)

    if request.method == 'POST':
        try:
            data = json.loads(request.body)
        except json.JSONDecodeError:
            return error_response("JSON invalide")

        produit = Produit.objects.create(
            nom=data.get('nom', ''),
            description=data.get('description', ''),
            duree_cuisson=data.get('duree_cuisson', ''),
            nombre_personnes=data.get('nombre_personnes', 1),
            prix=data.get('prix', 0),
        )
        return json_response({'id': produit.id, 'nom': produit.nom}, status=201)


@require_auth
@require_http_methods(["GET", "PUT", "DELETE"])
@csrf_exempt
def menu_detail_api(request, produit_id):
    """
    GET    /api/menu/<id>  → détail plat (modal React)
    PUT    /api/menu/<id>  → modifier
    DELETE /api/menu/<id>  → supprimer
    """
    try:
        produit = Produit.objects.get(pk=produit_id)
    except Produit.DoesNotExist:
        return error_response("Produit introuvable", status=404)

    if request.method == 'GET':
        ingredients = list(
            Composition_Produit.objects.filter(produit=produit)
            .select_related('ingredient')
            .values('ingredient__id', 'ingredient__nom', 'quantite_utilisee', 'ingredient__unite_de_mesure')
        )
        return json_response({
            'id': produit.id, 'nom': produit.nom,
            'description': produit.description,
            'duree_cuisson': produit.duree_cuisson,
            'nombre_personnes': produit.nombre_personnes,
            'prix': produit.prix,
            'ingredients': ingredients,
        })

    if request.method == 'PUT':
        try:
            data = json.loads(request.body)
        except json.JSONDecodeError:
            return error_response("JSON invalide")
        for field in ['nom', 'description', 'duree_cuisson', 'nombre_personnes', 'prix']:
            if field in data:
                setattr(produit, field, data[field])
        produit.save()
        return json_response({'id': produit.id, 'nom': produit.nom})

    if request.method == 'DELETE':
        produit.delete()
        return json_response({'message': 'Supprimé'})


# ─────────────────────────────────────────────
#  MODULE INVENTORY  →  /api/inventory
#  Correspond à : _app.inventory.tsx
#  Stock ledger + seuils + alertes
# ─────────────────────────────────────────────

@require_auth
@require_http_methods(["GET"])
def inventory_api(request):
    """
    GET /api/inventory
    Retourne tous les stocks avec flag critique.
    Utilisé par le ledger React et les alertes bannière.
    """
    stocks = Stock.objects.select_related('ingredient').all()
    data = []
    for s in stocks:
        data.append({
            'ingredient_id':   s.ingredient.id,
            'ingredient':      s.ingredient.nom,
            'unite':           s.ingredient.unite_de_mesure,
            'type':            s.ingredient.type,
            'quantite':        float(s.quantite_actuelle),
            'seuil_alerte':    float(s.seuil_alerte),
            'critique':        s.quantite_actuelle <= s.seuil_alerte,
            'pourcentage':     round(
                float(s.quantite_actuelle) / float(s.seuil_alerte) * 50
                if s.seuil_alerte > 0 else 100, 1
            ),
        })
    # Trier : critiques en premier
    data.sort(key=lambda x: x['critique'], reverse=True)
    return json_response(data)


@require_auth
@require_http_methods(["GET"])
def inventory_history_api(request, ingredient_id):
    """GET /api/inventory/<id>/history — historique des variations"""
    variations = Variation_Stock.objects.filter(
        ingredient_id=ingredient_id
    ).order_by('-date').values('date', 'type', 'quantite')
    return json_response(list(variations))


# ─────────────────────────────────────────────
#  MODULE EMPLOYEES  →  /api/employees
#  Correspond à : _app.employees.tsx
#  Grille staff avec badges rôle
# ─────────────────────────────────────────────

@require_auth
@require_roles('admin', 'directeur')
@require_http_methods(["GET", "POST"])
@csrf_exempt
def employees_api(request):
    """
    GET  /api/employees  → liste employés avec poste actuel
    POST /api/employees  → ajouter un employé
    """
    if request.method == 'GET':
        employes = Employe.objects.prefetch_related('affectation_set__poste').all()
        data = []
        for e in employes:
            # Poste actuel = affectation sans date_fin
            affectation = e.affectation_set.filter(date_fin__isnull=True).first()
            data.append({
                'id':           e.id,
                'nom':          e.nom,
                'prenom':       e.prenom,
                'tel':          e.tel,
                'salaire':      e.salaire,
                'date_embauche': str(e.date_embauche),
                'poste':        affectation.poste.libelle_poste if affectation else 'Non affecté',
            })
        return json_response(data)

    if request.method == 'POST':
        try:
            data = json.loads(request.body)
        except json.JSONDecodeError:
            return error_response("JSON invalide")
        employe = Employe.objects.create(
            nom=data.get('nom', ''),
            prenom=data.get('prenom', ''),
            tel=data.get('tel', ''),
            salaire=data.get('salaire', 0),
            date_embauche=data.get('date_embauche', timezone.now().date()),
        )
        return json_response({'id': employe.id}, status=201)


# ─────────────────────────────────────────────
#  MODULE RECIPES  →  /api/recipes
#  Correspond à : _app.recipes.tsx
#  Sidebar liste + détail (ingrédients + quantités)
# ─────────────────────────────────────────────

@require_auth
@require_roles('admin', 'directeur', 'chef', 'cuisinier')
@require_http_methods(["GET"])
def recipes_api(request):
    """GET /api/recipes — liste recettes pour sidebar React"""
    produits = Produit.objects.select_related('createur').all()
    data = []
    for p in produits:
        compo = list(
            Composition_Produit.objects.filter(produit=p)
            .select_related('ingredient')
            .values(
                'ingredient__nom',
                'ingredient__unite_de_mesure',
                'quantite_utilisee'
            )
        )
        data.append({
            'id':              p.id,
            'nom':             p.nom,
            'description':     p.description,
            'duree_cuisson':   p.duree_cuisson,
            'nombre_personnes': p.nombre_personnes,
            'chef':            str(p.createur) if p.createur else 'N/A',
            'ingredients':     compo,
        })
    return json_response(data)


# ─────────────────────────────────────────────
#  MODULE RESERVATIONS  →  /api/reserve
#  Correspond à : reserve.tsx (page publique)
# ─────────────────────────────────────────────

@csrf_exempt
@require_http_methods(["GET", "POST"])
def reservation_api(request):
    """
    GET  /api/reserve?date=YYYY-MM-DD  → créneaux disponibles
    POST /api/reserve                  → créer une réservation
    """
    if request.method == 'GET':
        date_str = request.GET.get('date')
        tables = Table.objects.all()
        data = []
        for t in tables:
            # Tables déjà réservées ce jour-là
            reservee = Reservation.objects.filter(
                table=t,
                date=date_str,
                statut='Confirmée'
            ).exists() if date_str else False
            data.append({
                'id':          t.id,
                'numero':      t.numero_table,
                'capacite':    t.capacite,
                'commentaire': t.commentaire,
                'disponible':  not reservee,
            })
        return json_response(data)

    if request.method == 'POST':
        try:
            data = json.loads(request.body)
        except json.JSONDecodeError:
            return error_response("JSON invalide")

        # Créer client si nouveau
        client, _ = Client.objects.get_or_create(
            email=data.get('email', ''),
            defaults={
                'nom':            data.get('nom', ''),
                'prenom':         data.get('prenom', ''),
                'tel':            data.get('tel', ''),
                'type_de_client': 'Particulier',
            }
        )
        try:
            table = Table.objects.get(pk=data['id_table'])
        except Table.DoesNotExist:
            return error_response("Table introuvable")

        reservation = Reservation.objects.create(
            client=client,
            table=table,
            date=data.get('date'),
            heure=data.get('heure'),
            statut='Confirmée',
        )
        return json_response({'id': reservation.id, 'statut': reservation.statut}, status=201)


# ─────────────────────────────────────────────
#  MODULE PUBLIC MENU  →  /api/carte
#  Correspond à : carte.tsx (page publique)
# ─────────────────────────────────────────────

@require_http_methods(["GET"])
def carte_api(request):
    """GET /api/carte — menu public (pas d'auth requise)"""
    produits = Produit.objects.all().values(
        'id', 'nom', 'description', 'duree_cuisson', 'nombre_personnes', 'prix'
    )
    return json_response(list(produits))