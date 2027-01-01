import type { TestPlan, TestStep } from "../lib/test-steps";
import type { ReadingPrefill } from "./ReadingForm";

type Props = {
  plan: TestPlan;
  onLog: (prefill: ReadingPrefill) => void;
};

function prefillFromStep(step: TestStep): ReadingPrefill {
  return {
    target_type: step.log.target_type,
    target_id: step.log.target_id,
    label: step.title,
    pin: step.log.pin,
    circuit: step.log.circuit,
    measurement: step.log.measurement,
    key_state: step.log.key_state,
    probe_from: step.log.probe_from,
    probe_to: step.log.probe_to,
  };
}

export function TestStepCards({ plan, onLog }: Props) {
  return (
    <div className="test-plan">
      <strong>{plan.item}</strong>
      <p>{plan.summary}</p>
      {plan.steps.map((step, index) => (
        <article key={`${step.title}-${index}`} className="test-step">
          <div className="reading-card-head">
            <strong>
              Step {index + 1}. {step.title}
            </strong>
          </div>
          <p>
            <b>Why:</b> {step.why}
          </p>
          <p>
            <b>Meter:</b> {step.meter_setting}
          </p>
          <p>
            <b>Probes:</b> {step.probe_from} → {step.probe_to}
          </p>
          <p>
            <b>How to connect:</b> {step.probe_method}
          </p>
          <p>
            <b>Key / engine:</b> {step.key_state.replaceAll("_", " ")}
          </p>
          <p>
            <b>Expected:</b> {step.expected}
          </p>
          <p className={step.expected_source === "verified" ? "spec-note" : "muted"}>
            {step.expected_source === "verified" ? "Expected value from this app's verified data." : "General guidance. Expected value not verified in this app's data."}
          </p>
          <p>
            <b>Pass:</b> {step.pass_means}
          </p>
          <p>
            <b>Fail:</b> {step.fail_means}
          </p>
          <p>
            <b>Next:</b> {step.next_step}
          </p>
          <p className="banner">{step.safety}</p>
          <button type="button" className="btn primary" onClick={() => onLog(prefillFromStep(step))}>
            Log this reading
          </button>
        </article>
      ))}
    </div>
  );
}
