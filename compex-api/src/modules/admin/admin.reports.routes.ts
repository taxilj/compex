import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { authenticate } from "../../middleware/authenticate.js";
import { requireRole } from "../../middleware/requireRole.js";
import { ok } from "../../lib/response.js";
import { prisma } from "../../lib/prisma.js";

const ReportQuery = z.object({
  days: z.coerce.number().int().min(7).max(365).default(30),
});

function dateKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export async function adminReportsRoutes(app: FastifyInstance): Promise<void> {
  app.addHook("preHandler", authenticate);
  app.addHook("preHandler", requireRole("STAFF", "ADMIN"));

  app.get("/overview", async (req, reply) => {
    const { days } = ReportQuery.parse(req.query);
    const to = new Date();
    const from = new Date(to);
    from.setUTCDate(from.getUTCDate() - (days - 1));
    from.setUTCHours(0, 0, 0, 0);
    const windowWhere = { createdAt: { gte: from } };

    const [
      leadCount,
      rfqCount,
      quotationCount,
      wonLeadCount,
      notificationFailureCount,
      leadsByStatus,
      leadsBySource,
      quotationsByStatus,
      recentLeads,
      recentRfqs,
    ] = await Promise.all([
      prisma.lead.count({ where: windowWhere }),
      prisma.rfq.count({ where: windowWhere }),
      prisma.quotation.count({ where: windowWhere }),
      prisma.lead.count({ where: { ...windowWhere, status: "WON" } }),
      prisma.lead.count({ where: { ...windowWhere, notificationStatus: "FAILED" } }),
      prisma.lead.groupBy({ by: ["status"], where: windowWhere, _count: { _all: true } }),
      prisma.lead.groupBy({ by: ["source"], where: windowWhere, _count: { _all: true } }),
      prisma.quotation.groupBy({ by: ["status"], where: windowWhere, _count: { _all: true } }),
      prisma.lead.findMany({ where: windowWhere, select: { createdAt: true }, orderBy: { createdAt: "asc" } }),
      prisma.rfq.findMany({ where: windowWhere, select: { createdAt: true }, orderBy: { createdAt: "asc" } }),
    ]);

    const daily = new Map<string, { date: string; leads: number; rfqs: number }>();
    for (let offset = 0; offset < days; offset += 1) {
      const date = new Date(from);
      date.setUTCDate(from.getUTCDate() + offset);
      const key = dateKey(date);
      daily.set(key, { date: key, leads: 0, rfqs: 0 });
    }
    recentLeads.forEach((lead) => {
      const row = daily.get(dateKey(lead.createdAt));
      if (row) row.leads += 1;
    });
    recentRfqs.forEach((rfq) => {
      const row = daily.get(dateKey(rfq.createdAt));
      if (row) row.rfqs += 1;
    });

    return reply.send(ok({
      window: { days, from: from.toISOString(), to: to.toISOString() },
      kpis: {
        leads: leadCount,
        rfqs: rfqCount,
        quotations: quotationCount,
        wonLeads: wonLeadCount,
        notificationFailures: notificationFailureCount,
        leadToRfqRate: leadCount ? Math.round((rfqCount / leadCount) * 1000) / 10 : 0,
      },
      funnel: leadsByStatus.map((row) => ({ status: row.status, count: row._count._all })),
      sources: leadsBySource.map((row) => ({ source: row.source, count: row._count._all })),
      quotationStatuses: quotationsByStatus.map((row) => ({ status: row.status, count: row._count._all })),
      daily: [...daily.values()],
    }));
  });
}
