from django.db import models

"""
models.py - Restaurant Management System
Basé sur le schéma MySQL existant.
Chaque classe correspond exactement à une table SQL.
"""

from django.contrib.auth.models import AbstractUser


# ─────────────────────────────────────────────
#  MODULE 1 : UTILISATEURS (custom auth)
# ─────────────────────────────────────────────

class User(AbstractUser):
    """
    On étend le User Django pour ajouter les rôles métier.
    Remplace le modèle User par défaut (voir settings.py → AUTH_USER_MODEL).
    """
    ROLE_CHOICES = [
        ('admin',       'Administrateur'),
        ('directeur',   'Directeur Général'),
        ('chef',        'Chef Cuisinier'),
        ('cuisinier',   'Cuisinier'),
        ('serveur',     'Serveur'),
        ('stock',       'Gestionnaire de Stock'),
        ('comptable',   'Comptable'),
        ('chauffeur',   'Chauffeur'),
        ('technicien',  'Technicien'),
        ('marketing',   'Agent Marketing'),
    ]
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='serveur')
    telephone = models.CharField(max_length=15, blank=True)

    def __str__(self):
        return f"{self.get_full_name()} ({self.get_role_display()})"
# Combine automatiquement le prénom (first_name) et le nom (last_name) de l'utilisateur séparés par un espace.
# get_role_display() est une méthode Django qui retourne la valeur lisible du champ role (ex: 'Chef Cuisinier' au lieu de 'chef').

# ─────────────────────────────────────────────
#  MODULE 2 : CLIENTS & TABLES & RÉSERVATIONS
# ─────────────────────────────────────────────

class Client(models.Model):
    TYPE_CHOICES = [
        ('Particulier', 'Particulier'),
        ('Entreprise',  'Entreprise'),
    ]
    # id_Client géré automatiquement par Django (AutoField)
    nom    = models.CharField(max_length=20)
    prenom = models.CharField(max_length=20)
    tel    = models.CharField(max_length=15)
    email  = models.EmailField(max_length=45)
    type_de_client = models.CharField(max_length=20, choices=TYPE_CHOICES)

    class Meta:
        db_table = 'Client'
        verbose_name = 'Client'

    def __str__(self):
        return f"{self.prenom} {self.nom}"


class Table(models.Model):
    numero_table = models.CharField(max_length=3)
    capacite     = models.IntegerField()
    commentaire  = models.TextField(blank=True)

    class Meta:
        db_table = 'Table'
        verbose_name = 'Table'

    def __str__(self):
        return f"Table {self.numero_table} ({self.capacite} pers.)"


class Reservation(models.Model):
    STATUT_CHOICES = [
        ('Confirmée', 'Confirmée'),
        ('Annulée',   'Annulée'),
        ('En attente','En attente'),
    ]
    client  = models.ForeignKey(Client, on_delete=models.CASCADE, db_column='id_Client')
    table   = models.ForeignKey(Table,  on_delete=models.CASCADE, db_column='id_Table')
    date    = models.DateField()
    heure   = models.TimeField()
    statut  = models.CharField(max_length=45, choices=STATUT_CHOICES, default='En attente')

    class Meta:
        db_table = 'Reservation'
        verbose_name = 'Réservation' #Définit le nom lisible de ce modèle au singulier dans l'interface d'administration Django.

    def __str__(self): #Cette méthode contrôle comment l'objet s'affiche dans l'administration de Django ou lors d'un print()
        return f"Résa {self.client} - {self.date} {self.heure}"


# ─────────────────────────────────────────────
#  MODULE 3 : RH — EMPLOYÉS, POSTES, AFFECTATIONS
# ─────────────────────────────────────────────

class Employe(models.Model):
    nom            = models.CharField(max_length=20)
    prenom         = models.CharField(max_length=20)
    tel            = models.CharField(max_length=15)
    salaire        = models.IntegerField()
    date_embauche  = models.DateField()

    class Meta:
        db_table = 'Employe'
        verbose_name = 'Employé'

    def __str__(self):
        return f"{self.prenom} {self.nom}"


class Poste(models.Model):
    libelle_poste = models.CharField(max_length=45)

    class Meta:
        db_table = 'Poste'

    def __str__(self):
        return self.libelle_poste


class Affectation(models.Model):
    employe    = models.ForeignKey(Employe, on_delete=models.CASCADE, db_column='id_Employe')
    poste      = models.ForeignKey(Poste,   on_delete=models.CASCADE, db_column='id_Poste')
    date_debut = models.DateField()
    date_fin   = models.DateField(null=True, blank=True)

    class Meta:
        db_table = 'Affectation'
        unique_together = [('employe', 'poste')]

    def __str__(self):
        return f"{self.employe} → {self.poste}"


class Supervision(models.Model):
    superviseur = models.ForeignKey(
        Employe, on_delete=models.CASCADE,
        related_name='supervisions_donnees', db_column='id_Superviseur'
    )
    employe = models.ForeignKey(
        Employe, on_delete=models.CASCADE,
        related_name='supervisions_recues', db_column='id_Employe'
    )
    date_debut = models.DateField()
    date_fin   = models.DateField(null=True, blank=True)

    class Meta:
        db_table = 'Supervision'
        unique_together = [('superviseur', 'employe')]


# ─────────────────────────────────────────────
#  MODULE 4 : INGRÉDIENTS & STOCK
# ─────────────────────────────────────────────

class Ingredient(models.Model):
    nom              = models.CharField(max_length=45)
    unite_de_mesure  = models.CharField(max_length=45)
    type             = models.CharField(max_length=30)

    class Meta:
        db_table = 'Ingredient'
        verbose_name = 'Ingrédient'

    def __str__(self):
        return f"{self.nom} ({self.unite_de_mesure})"


class Stock(models.Model):
    # Relation 1-1 avec Ingredient (même PK)
    ingredient       = models.OneToOneField(
        Ingredient, on_delete=models.CASCADE,
        primary_key=True, db_column='id_Ingredient'
    )
    quantite_actuelle = models.DecimalField(max_digits=10, decimal_places=2)
    seuil_alerte      = models.DecimalField(max_digits=10, decimal_places=2)

    class Meta:
        db_table = 'Stock'

    def __str__(self):
        return f"Stock {self.ingredient.nom}: {self.quantite_actuelle} {self.ingredient.unite_de_mesure}"

    @property
    def is_critical(self):
        """True si le stock est en dessous du seuil d'alerte."""
        return self.quantite_actuelle <= self.seuil_alerte


class Variation_Stock(models.Model):
    TYPE_CHOICES = [
        ('entrée', 'Entrée'),
        ('sortie', 'Sortie'),
    ]
    ingredient = models.ForeignKey(Ingredient, on_delete=models.CASCADE, db_column='id_Ingredient')
    date       = models.DateField()
    type       = models.CharField(max_length=10, choices=TYPE_CHOICES)
    quantite   = models.DecimalField(max_digits=10, decimal_places=2)

    class Meta:
        db_table = 'Variation_Stock'
        verbose_name = 'Variation de stock'

    def __str__(self):
        return f"{self.type} {self.quantite} {self.ingredient.nom} le {self.date}"


# ─────────────────────────────────────────────
#  MODULE 5 : PRODUITS (RECETTES)
# ─────────────────────────────────────────────

class Produit(models.Model):
    createur        = models.ForeignKey(
        Employe, on_delete=models.SET_NULL,
        null=True, db_column='id_Createur'
    )
    nom             = models.CharField(max_length=30)
    description     = models.CharField(max_length=45)
    duree_cuisson   = models.CharField(max_length=20)
    nombre_personnes = models.IntegerField()
    # Champ prix absent du SQL original — on l'ajoute pour le catalogue
    prix            = models.IntegerField(default=0)

    class Meta:
        db_table = 'Produit'

    def __str__(self):
        return self.nom


class Composition_Produit(models.Model):
    """Table de liaison Produit ↔ Ingrédient avec quantité."""
    produit           = models.ForeignKey(Produit,    on_delete=models.CASCADE, db_column='id_Produit')
    ingredient        = models.ForeignKey(Ingredient, on_delete=models.CASCADE, db_column='id_Ingredient')
    quantite_utilisee = models.DecimalField(max_digits=10, decimal_places=2)

    class Meta:
        db_table = 'Composition_Produit'
        unique_together = [('produit', 'ingredient')]

    def __str__(self):
        return f"{self.produit.nom} → {self.ingredient.nom} ({self.quantite_utilisee})"


# ─────────────────────────────────────────────
#  MODULE 6 : COMMANDES & FACTURES
# ─────────────────────────────────────────────

class Commande(models.Model):
    TYPE_CHOICES = [
        ('Sur place',  'Sur place'),
        ('À livrer',   'À livrer'),
        ('À emporter', 'À emporter'),
    ]
    PAIEMENT_CHOICES = [
        ('Espèces',      'Espèces'),
        ('Orange Money', 'Orange Money'),
        ('MTN MoMo',     'MTN MoMo'),
        ('Carte',        'Carte Bancaire'),
    ]
    client           = models.ForeignKey(Client, on_delete=models.CASCADE, db_column='id_Client')
    date             = models.DateTimeField()
    type             = models.CharField(max_length=30, choices=TYPE_CHOICES)
    montant_total    = models.IntegerField(default=0)
    mode_de_paiement = models.CharField(max_length=45, choices=PAIEMENT_CHOICES)

    class Meta:
        db_table = 'Commande'

    def __str__(self):
        return f"Commande #{self.pk} - {self.client} ({self.type})"

    def calculer_montant(self):
        """Recalcule montant_total depuis les lignes de commande."""
        total = sum(lc.prix_unitaire * lc.quantite for lc in self.lignes.all())
        self.montant_total = int(total)
        self.save()
        return self.montant_total


class Ligne_Commande(models.Model):
    commande     = models.ForeignKey(Commande, on_delete=models.CASCADE,
                                     related_name='lignes', db_column='id_Commande')
    produit      = models.ForeignKey(Produit,  on_delete=models.CASCADE, db_column='id_Produit')
    quantite     = models.DecimalField(max_digits=10, decimal_places=2)
    prix_unitaire = models.IntegerField()

    class Meta:
        db_table = 'Ligne_Commande'
        unique_together = [('commande', 'produit')]

    def __str__(self):
        return f"{self.produit.nom} x{self.quantite}"

    @property
    def sous_total(self):
        return int(self.prix_unitaire * self.quantite)


class Facture(models.Model):
    TYPE_CHOICES = [
        ('Facture Client', 'Facture Client'),
        ('Achat',          'Achat'),
        ('Marketing',      'Marketing'),
        ('Paiement Salaires', 'Paiement Salaires'),
        ('Loyer',          'Loyer'),
        ('Electricité',    'Electricité'),
        ('Eau',            'Eau'),
    ]
    date    = models.DateField()
    montant = models.IntegerField()
    type    = models.CharField(max_length=45, choices=TYPE_CHOICES)

    class Meta:
        db_table = 'Facture'

    def __str__(self):
        return f"Facture #{self.pk} - {self.type} ({self.montant} FCFA)"


# ─────────────────────────────────────────────
#  MODULE 7 : LIVRAISONS & VÉHICULES
# ─────────────────────────────────────────────

class Vehicule(models.Model):
    immatriculation = models.CharField(max_length=15)
    modele          = models.CharField(max_length=20)
    marque          = models.CharField(max_length=20)

    class Meta:
        db_table = 'Vehicule'
        verbose_name = 'Véhicule'

    def __str__(self):
        return f"{self.marque} {self.modele} ({self.immatriculation})"


class Deplacement(models.Model):
    chauffeur       = models.ForeignKey(
        Employe, on_delete=models.SET_NULL, null=True, db_column='id_Chauffeur'
    )
    vehicule        = models.ForeignKey(
        Vehicule, on_delete=models.SET_NULL, null=True, db_column='id_Vehicule'
    )
    date_depart     = models.DateTimeField()
    destination     = models.TextField()
    distance_totale = models.DecimalField(max_digits=10, decimal_places=2)

    class Meta:
        db_table = 'Deplacement'

    def __str__(self):
        return f"Déplacement → {self.destination} ({self.date_depart.date()})"


class Livraison(models.Model):
    commande    = models.OneToOneField(
        Commande, on_delete=models.CASCADE, db_column='id_Commande'
    )
    deplacement = models.ForeignKey(
        Deplacement, on_delete=models.SET_NULL, null=True, db_column='id_Deplacement'
    )

    class Meta:
        db_table = 'Livraison'

    def __str__(self):
        return f"Livraison commande #{self.commande.pk}"


# ─────────────────────────────────────────────
#  MODULE 8 : FOURNISSEURS & APPROVISIONNEMENT
# ─────────────────────────────────────────────

class Fournisseur(models.Model):
    nom     = models.CharField(max_length=45)
    tel     = models.CharField(max_length=15)
    adresse = models.CharField(max_length=45)

    class Meta:
        db_table = 'Fournisseur'

    def __str__(self):
        return self.nom


class Approvisionnement(models.Model):
    ingredient   = models.ForeignKey(Ingredient,  on_delete=models.CASCADE, db_column='id_Ingredient')
    fournisseur  = models.ForeignKey(Fournisseur, on_delete=models.CASCADE, db_column='id_Fournisseur')
    deplacement  = models.ForeignKey(Deplacement, on_delete=models.SET_NULL, null=True, db_column='id_Deplacement')
    date         = models.DateField()
    quantite     = models.DecimalField(max_digits=10, decimal_places=2)
    prix_unitaire = models.IntegerField()

    class Meta:
        db_table = 'Approvisionnement'

    def __str__(self):
        return f"Appro {self.ingredient.nom} - {self.date}"

    @property
    def montant_total(self):
        return int(self.quantite * self.prix_unitaire)


# ─────────────────────────────────────────────
#  MODULE 9 : ÉQUIPEMENTS & MAINTENANCE
# ─────────────────────────────────────────────

class Equipement(models.Model):
    ETAT_CHOICES = [
        ('Fonctionnel', 'Fonctionnel'),
        ('En panne',    'En panne'),
        ('En maintenance', 'En maintenance'),
    ]
    nom        = models.CharField(max_length=45)
    etat       = models.CharField(max_length=45, choices=ETAT_CHOICES)
    date_achat = models.DateField()

    class Meta:
        db_table = 'Equipement'
        verbose_name = 'Équipement'

    def __str__(self):
        return f"{self.nom} ({self.etat})"


class Maintenance(models.Model):
    TYPE_CHOICES = [
        ('Préventive', 'Préventive'),
        ('Corrective', 'Corrective'),
    ]
    technicien  = models.ForeignKey(
        Employe, on_delete=models.SET_NULL, null=True, db_column='id_Technicien'
    )
    equipement  = models.ForeignKey(Equipement, on_delete=models.CASCADE, db_column='id_Equipement')
    date        = models.DateField()
    type        = models.CharField(max_length=45, choices=TYPE_CHOICES)
    commentaire = models.TextField()

    class Meta:
        db_table = 'Maintenance'

    def __str__(self):
        return f"Maintenance {self.type} - {self.equipement.nom} ({self.date})"


# ─────────────────────────────────────────────
#  MODULE 10 : MARKETING
# ─────────────────────────────────────────────

class Action_Marketing(models.Model):
    TYPE_CHOICES = [
        ('Promo',     'Promotion'),
        ('Publicité', 'Publicité'),
        ('Événement', 'Événement'),
    ]
    responsable  = models.ForeignKey(
        Employe, on_delete=models.SET_NULL, null=True, db_column='id_Responsable'
    )
    type_action  = models.CharField(max_length=20, choices=TYPE_CHOICES)
    description  = models.TextField()
    date_debut   = models.DateField()
    date_fin     = models.DateField()
    budget       = models.IntegerField()

    class Meta:
        db_table = 'Action_Marketing'
        verbose_name = 'Action Marketing'

    def __str__(self):
        return f"{self.type_action} ({self.date_debut} → {self.date_fin})"