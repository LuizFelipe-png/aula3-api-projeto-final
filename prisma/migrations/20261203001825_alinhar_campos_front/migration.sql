/*
  Warnings:

  - You are about to drop the column `diaSemana` on the `turmas` table. All the data in the column will be lost.
  - You are about to drop the column `instrutor` on the `turmas` table. All the data in the column will be lost.
  - You are about to drop the column `modalidadeId` on the `turmas` table. All the data in the column will be lost.
  - You are about to drop the column `status` on the `turmas` table. All the data in the column will be lost.
  - Added the required column `dias_semana` to the `turmas` table without a default value. This is not possible if the table is not empty.
  - Added the required column `nome` to the `turmas` table without a default value. This is not possible if the table is not empty.
  - Added the required column `professor` to the `turmas` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "turmas" DROP CONSTRAINT "turmas_modalidadeId_fkey";

-- AlterTable
ALTER TABLE "modalidades" ADD COLUMN     "descricao" TEXT NOT NULL DEFAULT '';

-- AlterTable
ALTER TABLE "turmas" DROP COLUMN "diaSemana",
DROP COLUMN "instrutor",
DROP COLUMN "modalidadeId",
DROP COLUMN "status",
ADD COLUMN     "dias_semana" TEXT NOT NULL,
ADD COLUMN     "modalidade_id" INTEGER,
ADD COLUMN     "nivel" TEXT NOT NULL DEFAULT 'iniciante',
ADD COLUMN     "nome" TEXT NOT NULL,
ADD COLUMN     "professor" TEXT NOT NULL;

-- AddForeignKey
ALTER TABLE "turmas" ADD CONSTRAINT "turmas_modalidade_id_fkey" FOREIGN KEY ("modalidade_id") REFERENCES "modalidades"("id") ON DELETE SET NULL ON UPDATE CASCADE;
