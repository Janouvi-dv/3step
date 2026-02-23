import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Target, Users, DollarSign, AlertTriangle, CheckCircle2,
  ChevronDown, ChevronUp, Lightbulb, Shield, BarChart3, Layers,
} from "lucide-react";
import type { ProjectSchema } from "../utils/api";

const PHASE_COLORS = ["#D5583C", "#99A0CB", "#9BC184", "#E8A838", "#8B5CF6", "#EC4899"];

function Section({ title, icon: Icon, color, children, delay = 0 }: {
  title: string; icon: any; color: string; children: React.ReactNode; delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, type: "spring", stiffness: 200, damping: 25 }}
    >
      <div className="flex items-center gap-2 mb-3">
        <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ backgroundColor: color + "18" }}>
          <Icon className="w-4 h-4" style={{ color }} />
        </div>
        <h4 className="font-bold text-sm text-gray-900">{title}</h4>
      </div>
      {children}
    </motion.div>
  );
}

function PhaseCard({ phase, index }: { phase: ProjectSchema["phases"][0]; index: number }) {
  const [open, setOpen] = useState(false);
  const color = PHASE_COLORS[index % PHASE_COLORS.length];

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.05 * index }}
    >
      <button onClick={() => setOpen(!open)} className="w-full text-left">
        <div className="rounded-xl p-3 border-2 transition-all" style={{ borderColor: color + "40", backgroundColor: color + "08" }}>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <div className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-white flex-shrink-0" style={{ backgroundColor: color }}>
                {index + 1}
              </div>
              <span className="font-semibold text-sm text-gray-900 truncate">{phase.name}</span>
            </div>
            {open ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
          </div>

          <AnimatePresence>
            {open && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="mt-3 pt-3 border-t space-y-2" style={{ borderColor: color + "20" }}>
                  <p className="text-xs text-gray-600"><span className="font-semibold">Goal:</span> {phase.objective}</p>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Deliverables</span>
                    <ul className="mt-1 space-y-1">
                      {phase.deliverables.map((d, i) => (
                        <li key={i} className="flex items-start gap-1.5 text-xs text-gray-700">
                          <CheckCircle2 className="w-3 h-3 mt-0.5 flex-shrink-0" style={{ color }} />
                          {d}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <p className="text-[11px] text-gray-500 italic">Done when: {phase.definitionOfDone}</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </button>
    </motion.div>
  );
}

export function ProjectSchemaView({ schema, onContinue }: { schema: ProjectSchema; onContinue: () => void }) {
  return (
    <div className="w-full space-y-5">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center"
      >
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-[#FFEAE3] to-[#FFF3ED] mb-3">
          <Layers className="w-4 h-4 text-[#D5583C]" />
          <span className="text-xs font-bold text-[#D5583C] uppercase tracking-wider">Project Schema</span>
        </div>
        <h2 className="text-xl font-bold text-gray-900">{schema.projectName}</h2>
        <p className="text-sm text-gray-500 mt-1 italic">{schema.mission}</p>
      </motion.div>

      {/* Quick info row */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-3 gap-2"
      >
        <div className="bg-gray-50 rounded-xl p-3 text-center">
          <Users className="w-4 h-4 mx-auto text-[#99A0CB] mb-1" />
          <p className="text-[10px] font-bold uppercase text-gray-400">Target</p>
          <p className="text-xs text-gray-700 mt-0.5 leading-tight">{schema.targetUsers}</p>
        </div>
        <div className="bg-gray-50 rounded-xl p-3 text-center">
          <Target className="w-4 h-4 mx-auto text-[#D5583C] mb-1" />
          <p className="text-[10px] font-bold uppercase text-gray-400">Offer</p>
          <p className="text-xs text-gray-700 mt-0.5 leading-tight">{schema.coreOffer}</p>
        </div>
        <div className="bg-gray-50 rounded-xl p-3 text-center">
          <DollarSign className="w-4 h-4 mx-auto text-[#9BC184] mb-1" />
          <p className="text-[10px] font-bold uppercase text-gray-400">Revenue</p>
          <p className="text-xs text-gray-700 mt-0.5 leading-tight">{schema.revenueModel}</p>
        </div>
      </motion.div>

      {/* Phases - visual flow */}
      <Section title="Project Phases" icon={Layers} color="#D5583C" delay={0.15}>
        <div className="space-y-2">
          {schema.phases.map((phase, i) => (
            <PhaseCard key={i} phase={phase} index={i} />
          ))}
        </div>
        {/* Connecting line visual */}
        <div className="flex justify-center mt-3">
          <div className="flex items-center gap-1">
            {schema.phases.map((_, i) => (
              <div key={i} className="flex items-center">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: PHASE_COLORS[i % PHASE_COLORS.length] }} />
                {i < schema.phases.length - 1 && <div className="w-6 h-0.5 bg-gray-200" />}
              </div>
            ))}
          </div>
        </div>
      </Section>

      {/* Assumptions */}
      <Section title="Key Assumptions" icon={Lightbulb} color="#E8A838" delay={0.2}>
        <div className="space-y-1.5">
          {schema.assumptions.map((a, i) => (
            <div key={i} className="flex items-start gap-2 bg-amber-50 rounded-lg p-2.5">
              <span className="text-amber-500 text-xs mt-0.5">*</span>
              <span className="text-xs text-gray-700">{a}</span>
            </div>
          ))}
        </div>
      </Section>

      {/* Risks */}
      <Section title="Top Risks" icon={AlertTriangle} color="#EF4444" delay={0.25}>
        <div className="space-y-1.5">
          {schema.risks.slice(0, 5).map((r, i) => (
            <div key={i} className="bg-red-50 rounded-lg p-2.5">
              <div className="flex items-start gap-2">
                <Shield className="w-3 h-3 text-red-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs font-medium text-gray-800">{r.risk}</p>
                  <p className="text-[11px] text-green-700 mt-0.5">Mitigation: {r.mitigation}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* Success Metrics */}
      <Section title="Success Metrics" icon={BarChart3} color="#9BC184" delay={0.3}>
        <div className="space-y-1.5">
          {schema.successMetrics.map((m, i) => (
            <div key={i} className="flex items-center gap-2 bg-green-50 rounded-lg p-2.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-green-500 flex-shrink-0" />
              <span className="text-xs text-gray-700">{m}</span>
            </div>
          ))}
        </div>
      </Section>

      {/* Continue button */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="pt-2 pb-4"
      >
        <button
          onClick={onContinue}
          className="w-full py-4 rounded-2xl bg-gradient-to-r from-[#D5583C] to-[#C14A33] text-white font-bold text-base shadow-[0_8px_24px_rgba(213,88,60,0.35)] hover:shadow-[0_12px_32px_rgba(213,88,60,0.45)] transition-all flex items-center justify-center gap-2"
        >
          <BarChart3 className="w-5 h-5" />
          Generate 14-Day Execution Plan
        </button>
        <p className="text-[11px] text-gray-400 text-center mt-2">
          {schema.phases.length} phases · {schema.risks.length} risks identified · {schema.successMetrics.length} success metrics
        </p>
      </motion.div>
    </div>
  );
}
