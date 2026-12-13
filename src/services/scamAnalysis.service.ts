import { RISK_LEVEL } from "../schemas/scamAnalysis.schema";
import { ScamAnalysisModel } from "../models/scamAnalysis.model";

const scamAnalysisServices = {
  create: async (data: {
    user_id: string;
    riskLevel: RISK_LEVEL;
    reasons: string[];
    recommendations: string[];
  }) => {
    return await ScamAnalysisModel.create(data);
  },

  countByUserSince: async (userId: string, since: Date) => {
    return await ScamAnalysisModel.countDocuments({
      user_id: userId,
      createdAt: { $gte: since },
    });
  },
};

export { scamAnalysisServices };
