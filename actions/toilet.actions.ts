"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function getToilets() {
  return await prisma.toilet.findMany({
    include: {
      aiScore: true,
      reports: {
        orderBy: { createdAt: "desc" },
        take: 5,
      },
    },
  });
}

export async function getReports(filters?: { 
  userId?: string; 
  assignedAgentId?: string;
  status?: string;
}) {
  return await prisma.report.findMany({
    where: filters,
    include: {
      toilet: true,
      user: true,
      assignedAgent: true,
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function createReport(data: {
  toiletId: string;
  userId?: string;
  issueType: string;
  description?: string;
  newToiletStatus?: string;
}) {
  const report = await prisma.report.create({
    data: {
      toiletId: data.toiletId,
      userId: data.userId,
      issueType: data.issueType,
      description: data.description,
    },
  });

  if (data.newToiletStatus) {
    await prisma.toilet.update({
      where: { id: data.toiletId },
      data: { status: data.newToiletStatus },
    });
  }

  revalidatePath("/");
  return report;
}

export async function createToilet(data: {
  name: string;
  latitude: number;
  longitude: number;
  district: string;
  status: string;
}) {
  const toilet = await prisma.toilet.create({
    data,
  });
  revalidatePath("/");
  return toilet;
}

export async function assignReport(reportId: string, agentId: string) {
  const report = await prisma.report.update({
    where: { id: reportId },
    data: { 
      assignedAgentId: agentId,
      status: "ASSIGNED",
    },
  });
  revalidatePath("/");
  return report;
}

export async function acceptReport(reportId: string, agentId: string) {
  const report = await prisma.report.updateMany({
    where: { 
      id: reportId,
      assignedAgentId: agentId
    },
    data: { 
      status: "IN_PROGRESS",
    },
  });
  revalidatePath("/");
  return report;
}

// Agent submission for review
export async function submitResolutionReport(
  reportId: string, 
  agentId: string, 
  resolutionText: string,
  aiSuggestions?: string
) {
  const report = await prisma.report.updateMany({
    where: { 
      id: reportId,
      assignedAgentId: agentId
    },
    data: { 
      status: "SUBMITTED",
      resolutionText: resolutionText,
      aiSuggestions: aiSuggestions,
    },
  });
  revalidatePath("/");
  return report;
}

// Admin review (Approve/Reject)
export async function reviewReport(reportId: string, status: "RESOLVED" | "REJECTED", feedback?: string) {
  const report = await prisma.report.update({
    where: { id: reportId },
    data: { 
      status: status,
      adminFeedback: feedback,
    },
  });
  revalidatePath("/");
  return report;
}

// Admin toggle archive
export async function toggleArchiveReport(reportId: string, isArchived: boolean) {
  const report = await prisma.report.update({
    where: { id: reportId },
    data: { isArchived },
  });
  revalidatePath("/");
  return report;
}

// Save final AI feedback (Awareness/Security)
export async function saveFinalReportFeedback(reportId: string, feedback: string) {
  const report = await prisma.report.update({
    where: { id: reportId },
    data: { aiFinalFeedback: feedback },
  });
  revalidatePath("/");
  return report;
}

export async function getAgents() {
  return await prisma.user.findMany({
    where: { role: "AGENT" },
  });
}

export async function deleteReport(reportId: string, userId: string) {
  const report = await prisma.report.deleteMany({
    where: { 
      id: reportId,
      userId: userId // Security check: only owner can delete
    },
  });
  revalidatePath("/");
  return report;
}

export async function getAdminStats() {
  const [toiletCount, reportCount, agentCount] = await Promise.all([
    prisma.toilet.count(),
    prisma.report.count({ where: { status: "PENDING" } }),
    prisma.user.count({ where: { role: "AGENT" } }),
  ]);

  return { toiletCount, pendingReports: reportCount, agentCount };
}
