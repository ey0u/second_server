/*
  Warnings:

  - A unique constraint covering the columns `[submittedById,periodAssignmentId]` on the table `Submission` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "Submission_submittedById_periodAssignmentId_key" ON "Submission"("submittedById", "periodAssignmentId");
