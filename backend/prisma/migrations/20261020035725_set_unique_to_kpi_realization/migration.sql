/*
  Warnings:

  - You are about to alter the column `created_at` on the `kpi_description` table. The data in that column could be lost. The data in that column will be cast from `Timestamp(0)` to `Timestamp`.
  - A unique constraint covering the columns `[kpi_id,year,month]` on the table `kpi_realization` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE `kpi_description` MODIFY `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- CreateIndex
CREATE UNIQUE INDEX `kpi_realization_kpi_id_year_month_key` ON `kpi_realization`(`kpi_id`, `year`, `month`);
