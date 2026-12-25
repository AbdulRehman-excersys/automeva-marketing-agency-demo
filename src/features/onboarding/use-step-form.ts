"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm, type DefaultValues, type FieldValues, type Resolver } from "react-hook-form";
import { sampleAnswers } from "@/domain/logic/samples";
import { SECTION_STEPS } from "@/domain/logic/onboarding";
import { onboardingSchemas } from "@/domain/schemas";
import type { Onboarding, OnboardingData, OnboardingSection } from "@/domain/types";
import { actions } from "@/store/actions";

/** One wizard step: validation, autosave on every change, and sample answers. */
export function useStepForm<K extends OnboardingSection>(section: K, record: Onboarding) {
  type Values = OnboardingData[K] & FieldValues;
  const form = useForm<Values>({
    resolver: zodResolver(onboardingSchemas[section] as never) as unknown as Resolver<Values>,
    defaultValues: record.data[section] as unknown as DefaultValues<Values>,
  });
  const { subscribe, getValues } = form;
  const step = SECTION_STEPS.indexOf(section);

  useEffect(
    () =>
      subscribe({
        formState: { values: true },
        callback: () =>
          actions.saveDraft(record.clientId, section, structuredClone(getValues()), step),
      }),
    [subscribe, getValues, record.clientId, section, step],
  );

  const submit = form.handleSubmit((values) => {
    actions.completeSection(record.clientId, section, values);
    actions.setOnboardingStep(record.clientId, step + 1);
  });

  const fillSample = () => {
    const sample = sampleAnswers(section, record.data) as Values;
    form.reset(sample, { keepDefaultValues: true });
    actions.saveDraft(record.clientId, section, sample, step);
  };

  return { form, submit, fillSample };
}
