-- CreateTable
CREATE TABLE `utilisateur` (
    `id` INTEGER UNSIGNED NOT NULL AUTO_INCREMENT,
    `nom` VARCHAR(100) NOT NULL,
    `prenom` VARCHAR(100) NULL,
    `email` VARCHAR(150) NOT NULL,
    `password_hash` VARCHAR(255) NOT NULL,
    `role` ENUM('patient', 'operateur', 'admin') NOT NULL,
    `etat` ENUM('actif', 'inactif', 'bloque') NOT NULL DEFAULT 'inactif',
    `avatar` VARCHAR(255) NULL,
    `telephone` VARCHAR(20) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,
    `deleted_at` DATETIME(3) NULL,

    UNIQUE INDEX `utilisateur_email_key`(`email`),
    INDEX `utilisateur_role_idx`(`role`),
    INDEX `utilisateur_etat_idx`(`etat`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `patient` (
    `id` INTEGER UNSIGNED NOT NULL,
    `date_naissance` DATE NULL,
    `groupe_sanguin` ENUM('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-') NULL,
    `allergie` TEXT NULL,
    `antecedents` TEXT NULL,
    `adresse` VARCHAR(255) NULL,
    `quartier` VARCHAR(100) NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `operateur_sante` (
    `id` INTEGER UNSIGNED NOT NULL,
    `etablissement_id` INTEGER UNSIGNED NOT NULL,
    `poste` VARCHAR(100) NULL,
    `valide` BOOLEAN NOT NULL DEFAULT false,
    `date_validation` DATETIME(3) NULL,

    INDEX `operateur_sante_etablissement_id_idx`(`etablissement_id`),
    INDEX `operateur_sante_valide_idx`(`valide`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `administrateur` (
    `id` INTEGER UNSIGNED NOT NULL,
    `niveau_acces` TINYINT NOT NULL DEFAULT 2,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `comptes` (
    `id` INTEGER UNSIGNED NOT NULL AUTO_INCREMENT,
    `utilisateur_id` INTEGER UNSIGNED NOT NULL,
    `username` VARCHAR(80) NULL,
    `bio` TEXT NULL,
    `is_boosted` BOOLEAN NOT NULL DEFAULT false,
    `boost_expire` DATETIME(3) NULL,

    UNIQUE INDEX `comptes_utilisateur_id_key`(`utilisateur_id`),
    UNIQUE INDEX `comptes_username_key`(`username`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `refresh_tokens` (
    `id` INTEGER UNSIGNED NOT NULL AUTO_INCREMENT,
    `utilisateur_id` INTEGER UNSIGNED NOT NULL,
    `token_hash` VARCHAR(255) NOT NULL,
    `expires_at` DATETIME(3) NOT NULL,
    `revoked` BOOLEAN NOT NULL DEFAULT false,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `refresh_tokens_utilisateur_id_idx`(`utilisateur_id`),
    INDEX `refresh_tokens_token_hash_idx`(`token_hash`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `notifications` (
    `id` INTEGER UNSIGNED NOT NULL AUTO_INCREMENT,
    `utilisateur_id` INTEGER UNSIGNED NOT NULL,
    `type` VARCHAR(60) NOT NULL,
    `message` TEXT NOT NULL,
    `data` JSON NULL,
    `lu` BOOLEAN NOT NULL DEFAULT false,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `notifications_utilisateur_id_lu_idx`(`utilisateur_id`, `lu`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `etablissement` (
    `id` INTEGER UNSIGNED NOT NULL AUTO_INCREMENT,
    `nom` VARCHAR(150) NOT NULL,
    `type` ENUM('hopital', 'clinique', 'centre_sante', 'urgences') NOT NULL,
    `adresse` VARCHAR(255) NOT NULL,
    `quartier` VARCHAR(100) NULL,
    `email` VARCHAR(150) NULL,
    `telephone` VARCHAR(20) NULL,
    `latitude` DECIMAL(10, 8) NOT NULL,
    `longitude` DECIMAL(11, 8) NOT NULL,
    `etat` ENUM('actif', 'suspendu', 'ferme') NOT NULL DEFAULT 'actif',
    `logo` VARCHAR(255) NULL,
    `description` TEXT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `etablissement_etat_idx`(`etat`),
    INDEX `etablissement_quartier_idx`(`quartier`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `service` (
    `id` INTEGER UNSIGNED NOT NULL AUTO_INCREMENT,
    `etablissement_id` INTEGER UNSIGNED NOT NULL,
    `nom` VARCHAR(120) NOT NULL,
    `type_service` ENUM('urgences', 'reanimation', 'chirurgie', 'pediatrie', 'maternite', 'medecine_generale', 'autre') NOT NULL,
    `lits_total` SMALLINT UNSIGNED NOT NULL DEFAULT 0,
    `lits_disponibles` SMALLINT UNSIGNED NOT NULL DEFAULT 0,
    `lits_occupes` SMALLINT UNSIGNED NOT NULL DEFAULT 0,
    `lits_maintenance` SMALLINT UNSIGNED NOT NULL DEFAULT 0,
    `statut_service` ENUM('ouvert', 'ferme', 'surcharge') NOT NULL DEFAULT 'ouvert',
    `derniere_maj` DATETIME(3) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `service_etablissement_id_idx`(`etablissement_id`),
    INDEX `service_type_service_idx`(`type_service`),
    INDEX `service_lits_disponibles_idx`(`lits_disponibles`),
    INDEX `service_statut_service_idx`(`statut_service`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `infrastructure` (
    `id` INTEGER UNSIGNED NOT NULL AUTO_INCREMENT,
    `service_id` INTEGER UNSIGNED NOT NULL,
    `nom` VARCHAR(150) NOT NULL,
    `description` TEXT NULL,
    `quantite` SMALLINT UNSIGNED NOT NULL DEFAULT 1,
    `etat` ENUM('disponible', 'en_usage', 'maintenance') NOT NULL DEFAULT 'disponible',

    INDEX `infrastructure_service_id_idx`(`service_id`),
    INDEX `infrastructure_etat_idx`(`etat`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `disponibilite_historique` (
    `id` INTEGER UNSIGNED NOT NULL AUTO_INCREMENT,
    `service_id` INTEGER UNSIGNED NOT NULL,
    `lits_disponibles` SMALLINT UNSIGNED NOT NULL,
    `lits_occupes` SMALLINT UNSIGNED NOT NULL,
    `lits_maintenance` SMALLINT UNSIGNED NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `disponibilite_historique_service_id_created_at_idx`(`service_id`, `created_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `specialistes` (
    `id` INTEGER UNSIGNED NOT NULL AUTO_INCREMENT,
    `etablissement_id` INTEGER UNSIGNED NOT NULL,
    `nom` VARCHAR(100) NOT NULL,
    `prenom` VARCHAR(100) NULL,
    `specialite` VARCHAR(120) NOT NULL,
    `email` VARCHAR(150) NULL,
    `telephone` VARCHAR(20) NULL,
    `statut` ENUM('disponible', 'indisponible', 'en_consultation', 'conge') NOT NULL DEFAULT 'disponible',
    `photo` VARCHAR(255) NULL,
    `jours_consultation` JSON NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `deleted_at` DATETIME(3) NULL,

    INDEX `specialistes_etablissement_id_idx`(`etablissement_id`),
    INDEX `specialistes_specialite_idx`(`specialite`),
    INDEX `specialistes_statut_idx`(`statut`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `rendezvous` (
    `id` INTEGER UNSIGNED NOT NULL AUTO_INCREMENT,
    `patient_id` INTEGER UNSIGNED NOT NULL,
    `specialiste_id` INTEGER UNSIGNED NOT NULL,
    `etablissement_id` INTEGER UNSIGNED NOT NULL,
    `objet` VARCHAR(255) NOT NULL,
    `date_rdv` DATETIME(3) NOT NULL,
    `statut` ENUM('en_attente', 'confirme', 'annule', 'effectue') NOT NULL DEFAULT 'en_attente',
    `notes` TEXT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `rendezvous_patient_id_idx`(`patient_id`),
    INDEX `rendezvous_specialiste_id_idx`(`specialiste_id`),
    INDEX `rendezvous_date_rdv_idx`(`date_rdv`),
    INDEX `rendezvous_statut_idx`(`statut`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `demande` (
    `id` INTEGER UNSIGNED NOT NULL AUTO_INCREMENT,
    `patient_id` INTEGER UNSIGNED NOT NULL,
    `operateur_id` INTEGER UNSIGNED NULL,
    `service_id` INTEGER UNSIGNED NULL,
    `objet` VARCHAR(255) NOT NULL,
    `description` TEXT NULL,
    `type_demande` ENUM('lit', 'rendezvous', 'information', 'urgence') NOT NULL,
    `statut` ENUM('en_attente', 'en_cours', 'validee', 'rejetee', 'annulee') NOT NULL DEFAULT 'en_attente',
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `demande_patient_id_idx`(`patient_id`),
    INDEX `demande_operateur_id_idx`(`operateur_id`),
    INDEX `demande_statut_idx`(`statut`),
    INDEX `demande_type_demande_idx`(`type_demande`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `commentaire` (
    `id` INTEGER UNSIGNED NOT NULL AUTO_INCREMENT,
    `patient_id` INTEGER UNSIGNED NOT NULL,
    `etablissement_id` INTEGER UNSIGNED NULL,
    `service_id` INTEGER UNSIGNED NULL,
    `specialiste_id` INTEGER UNSIGNED NULL,
    `note` TINYINT UNSIGNED NULL,
    `objet` VARCHAR(200) NULL,
    `message` TEXT NOT NULL,
    `visible` BOOLEAN NOT NULL DEFAULT false,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `commentaire_patient_id_idx`(`patient_id`),
    INDEX `commentaire_etablissement_id_idx`(`etablissement_id`),
    INDEX `commentaire_visible_idx`(`visible`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `annonces` (
    `id` INTEGER UNSIGNED NOT NULL AUTO_INCREMENT,
    `operateur_id` INTEGER UNSIGNED NOT NULL,
    `titre` VARCHAR(200) NOT NULL,
    `description` TEXT NOT NULL,
    `fichier` VARCHAR(255) NULL,
    `type_annonce` ENUM('recrutement', 'information', 'evenement', 'urgence') NOT NULL,
    `is_boostee` BOOLEAN NOT NULL DEFAULT false,
    `boost_expire` DATETIME(3) NULL,
    `visible` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `annonces_operateur_id_idx`(`operateur_id`),
    INDEX `annonces_is_boostee_idx`(`is_boostee`),
    INDEX `annonces_visible_idx`(`visible`),
    INDEX `annonces_created_at_idx`(`created_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `paiement` (
    `id` INTEGER UNSIGNED NOT NULL AUTO_INCREMENT,
    `utilisateur_id` INTEGER UNSIGNED NOT NULL,
    `objet_type` ENUM('rendezvous', 'boost_annonce', 'boost_compte') NOT NULL,
    `objet_id` INTEGER UNSIGNED NULL,
    `montant` DECIMAL(10, 2) NOT NULL,
    `devise` CHAR(3) NOT NULL DEFAULT 'XAF',
    `moyen_paiement` ENUM('fapshi', 'orange_money', 'mtn_momo', 'paypal', 'virement') NOT NULL,
    `statut` ENUM('en_attente', 'valide', 'echoue', 'rembourse') NOT NULL DEFAULT 'en_attente',
    `reference` VARCHAR(100) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `paiement_utilisateur_id_idx`(`utilisateur_id`),
    INDEX `paiement_statut_idx`(`statut`),
    INDEX `paiement_moyen_paiement_idx`(`moyen_paiement`),
    INDEX `paiement_objet_type_idx`(`objet_type`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `_RdvUtilisateurs` (
    `A` INTEGER UNSIGNED NOT NULL,
    `B` INTEGER UNSIGNED NOT NULL,

    UNIQUE INDEX `_RdvUtilisateurs_AB_unique`(`A`, `B`),
    INDEX `_RdvUtilisateurs_B_index`(`B`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `patient` ADD CONSTRAINT `patient_id_fkey` FOREIGN KEY (`id`) REFERENCES `utilisateur`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `operateur_sante` ADD CONSTRAINT `operateur_sante_id_fkey` FOREIGN KEY (`id`) REFERENCES `utilisateur`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `operateur_sante` ADD CONSTRAINT `operateur_sante_etablissement_id_fkey` FOREIGN KEY (`etablissement_id`) REFERENCES `etablissement`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `administrateur` ADD CONSTRAINT `administrateur_id_fkey` FOREIGN KEY (`id`) REFERENCES `utilisateur`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `comptes` ADD CONSTRAINT `comptes_utilisateur_id_fkey` FOREIGN KEY (`utilisateur_id`) REFERENCES `utilisateur`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `refresh_tokens` ADD CONSTRAINT `refresh_tokens_utilisateur_id_fkey` FOREIGN KEY (`utilisateur_id`) REFERENCES `utilisateur`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `notifications` ADD CONSTRAINT `notifications_utilisateur_id_fkey` FOREIGN KEY (`utilisateur_id`) REFERENCES `utilisateur`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `service` ADD CONSTRAINT `service_etablissement_id_fkey` FOREIGN KEY (`etablissement_id`) REFERENCES `etablissement`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `infrastructure` ADD CONSTRAINT `infrastructure_service_id_fkey` FOREIGN KEY (`service_id`) REFERENCES `service`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `disponibilite_historique` ADD CONSTRAINT `disponibilite_historique_service_id_fkey` FOREIGN KEY (`service_id`) REFERENCES `service`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `specialistes` ADD CONSTRAINT `specialistes_etablissement_id_fkey` FOREIGN KEY (`etablissement_id`) REFERENCES `etablissement`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `rendezvous` ADD CONSTRAINT `rendezvous_patient_id_fkey` FOREIGN KEY (`patient_id`) REFERENCES `patient`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `rendezvous` ADD CONSTRAINT `rendezvous_specialiste_id_fkey` FOREIGN KEY (`specialiste_id`) REFERENCES `specialistes`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `rendezvous` ADD CONSTRAINT `rendezvous_etablissement_id_fkey` FOREIGN KEY (`etablissement_id`) REFERENCES `etablissement`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `demande` ADD CONSTRAINT `demande_patient_id_fkey` FOREIGN KEY (`patient_id`) REFERENCES `patient`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `demande` ADD CONSTRAINT `demande_operateur_id_fkey` FOREIGN KEY (`operateur_id`) REFERENCES `operateur_sante`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `demande` ADD CONSTRAINT `demande_service_id_fkey` FOREIGN KEY (`service_id`) REFERENCES `service`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `commentaire` ADD CONSTRAINT `commentaire_patient_id_fkey` FOREIGN KEY (`patient_id`) REFERENCES `patient`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `commentaire` ADD CONSTRAINT `commentaire_etablissement_id_fkey` FOREIGN KEY (`etablissement_id`) REFERENCES `etablissement`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `commentaire` ADD CONSTRAINT `commentaire_service_id_fkey` FOREIGN KEY (`service_id`) REFERENCES `service`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `commentaire` ADD CONSTRAINT `commentaire_specialiste_id_fkey` FOREIGN KEY (`specialiste_id`) REFERENCES `specialistes`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `annonces` ADD CONSTRAINT `annonces_operateur_id_fkey` FOREIGN KEY (`operateur_id`) REFERENCES `operateur_sante`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `paiement` ADD CONSTRAINT `paiement_utilisateur_id_fkey` FOREIGN KEY (`utilisateur_id`) REFERENCES `utilisateur`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `_RdvUtilisateurs` ADD CONSTRAINT `_RdvUtilisateurs_A_fkey` FOREIGN KEY (`A`) REFERENCES `rendezvous`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `_RdvUtilisateurs` ADD CONSTRAINT `_RdvUtilisateurs_B_fkey` FOREIGN KEY (`B`) REFERENCES `utilisateur`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
