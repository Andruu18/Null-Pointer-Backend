import { model, Schema, Types } from "mongoose";
import { RISK_LEVEL } from "../schemas/scamAnalysis.schema";

// Guardamos SOLO el resultado del análisis, nunca el mensaje original:
// la especificación pide conservar únicamente el resultado necesario.
interface ScamAnalysis {
  user_id: Types.ObjectId;
  riskLevel: RISK_LEVEL;
  reasons: string[];
  recommendations: string[];
}

const scamAnalysisSchema = new Schema<ScamAnalysis>(
  {
    user_id: { type: Schema.Types.ObjectId, ref: "User", required: true },
    riskLevel: {
      type: String,
      enum: Object.values(RISK_LEVEL),
      required: true,
    },
    reasons: { type: [String], required: true },
    recommendations: { type: [String], required: true },
  },
  { timestamps: true },
);

// Índice para contar rápido "cuántos análisis hizo este usuario desde tal fecha"
scamAnalysisSchema.index({ user_id: 1, createdAt: -1 });

const ScamAnalysisModel = model<ScamAnalysis>("ScamAnalysis", scamAnalysisSchema);

export type { ScamAnalysis };
export { ScamAnalysisModel };
