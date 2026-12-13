import { Router, Request, Response } from 'express';
import { ALL_PORTAL_COUNTRIES, getPortalCountryById } from './countries';
import { evaluatePortalRecordFit, StudentFitProfile } from './fitEvaluator';

export const portalsRouter = Router();

portalsRouter.get('/', (_req: Request, res: Response) => {
  const summaries = ALL_PORTAL_COUNTRIES.map((entry) => ({
    id: entry.id,
    country: entry.country,
    countryCode: entry.countryCode,
    portalName: entry.portalName,
    portalUrl: entry.portalUrl,
    syncMode: entry.syncMode,
    lastSynced: entry.lastSynced,
    summary: entry.summary,
    capabilities: entry.capabilities,
    recordCount: entry.records.length,
  }));

  res.json({
    totalCountries: summaries.length,
    portals: summaries,
  });
});

portalsRouter.get('/:countryId', (req: Request, res: Response) => {
  const portal = getPortalCountryById(req.params.countryId);
  if (!portal) {
    res.status(404).json({ error: `Country portal not found for "${req.params.countryId}"` });
    return;
  }

  const profile: StudentFitProfile = {
    marksPercentage:
      typeof req.query.marks === 'string' && req.query.marks.trim() !== ''
        ? Number(req.query.marks)
        : undefined,
    annualBudgetPkr:
      typeof req.query.budgetPkr === 'string' && req.query.budgetPkr.trim() !== ''
        ? Number(req.query.budgetPkr)
        : undefined,
    targetDegree:
      typeof req.query.degree === 'string' && req.query.degree.trim() !== ''
        ? req.query.degree
        : undefined,
  };

  const evaluatedRecords = portal.records.map((record) =>
    evaluatePortalRecordFit(record, profile)
  );

  res.json({
    portal: {
      id: portal.id,
      country: portal.country,
      countryCode: portal.countryCode,
      portalName: portal.portalName,
      portalUrl: portal.portalUrl,
      syncMode: portal.syncMode,
      lastSynced: portal.lastSynced,
      summary: portal.summary,
      capabilities: portal.capabilities,
    },
    records: evaluatedRecords,
  });
});