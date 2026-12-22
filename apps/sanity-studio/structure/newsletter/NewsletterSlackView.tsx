import { endOfDay } from "date-fns/endOfDay";
import { startOfDay } from "date-fns/startOfDay";
import { subDays } from "date-fns/subDays";
import { useMemo, useState } from "react";
import {
  BodyLong,
  Box,
  Button,
  CopyButton,
  DatePicker,
  HStack,
  InlineMessage,
  type RangeValidationT,
  Textarea,
  VStack,
  useRangeDatepicker,
} from "@navikt/ds-react";
import { PostToSlackButton } from "./PostToSlackButton";
import type { FeedbackT } from "./feedback";
import { formatSlackMessage, toSlackHtml } from "./format-slack-message";
import { newsletterPayloadSchema } from "./newsletter-schema";
import {
  type QueryDateRangeT,
  useBuildNewsletterEntries,
} from "./useBuildNewsletterEntries";

export const NewsletterSlackView = () => {
  const [validation, setValidation] = useState<RangeValidationT>();
  const [initialRange] = useState(() => ({
    from: subDays(startOfDay(new Date()), 6),
    to: new Date(),
  }));
  const { datepickerProps, fromInputProps, toInputProps, selectedRange } =
    useRangeDatepicker({
      defaultSelected: initialRange,
      onValidate: setValidation,
    });

  const isInverted =
    !!selectedRange?.from &&
    !!selectedRange.to &&
    selectedRange.from > selectedRange.to;

  const range = useMemo<QueryDateRangeT | undefined>(
    () =>
      selectedRange?.from && selectedRange.to && !isInverted
        ? {
            from: selectedRange.from,
            to: endOfDay(selectedRange.to),
          }
        : undefined,
    [selectedRange, isInverted],
  );
  const { status, entries } = useBuildNewsletterEntries(range);

  const generatedText = useMemo(
    () => (range && entries ? formatSlackMessage(entries, range) : ""),
    [range, entries],
  );

  /* Edits are tied to the text they were made on, so a new period resets them */
  const [edit, setEdit] = useState<{ base: string; text: string }>();
  const [feedback, setFeedback] = useState<FeedbackT>(null);

  const text = edit?.base === generatedText ? edit.text : generatedText;
  const setText = (value: string) =>
    setEdit({ base: generatedText, text: value });

  const textError =
    status === "ready"
      ? newsletterPayloadSchema.shape.text.safeParse(text).error?.issues[0]
          .message
      : undefined;

  return (
    <Box padding="space-24" maxWidth="60rem">
      <VStack gap="space-24">
        <BodyLong>
          Samler nye artikler og endringslogg-innlegg for valgt periode. Rediger
          teksten og kopier den inn i Slack, eller legg den ut direkte. Du kan
          også tagge noen ved å bruke deres @slackId, for eksempel  
          {"<@U0BQRGZENSY>"}. Du finner IDen i profilen til den du skal tagge
          under ⋮ og Copy member ID.
        </BodyLong>
        <DatePicker {...datepickerProps}>
          <HStack wrap gap="space-16">
            <DatePicker.Input
              {...fromInputProps}
              label="Fra"
              error={validation && getDateError(validation.from)}
            />
            <DatePicker.Input
              {...toInputProps}
              label="Til"
              error={
                isInverted
                  ? TO_BEFORE_FROM_ERROR
                  : validation && getDateError(validation.to)
              }
            />
          </HStack>
        </DatePicker>

        {status === "error" ? (
          <InlineMessage status="error">
            Klarte ikke å hente innhold for perioden.
          </InlineMessage>
        ) : (
          <Textarea
            label="Melding"
            description="Teksten kan redigeres før du kopierer den. Lenker skrives som [tekst](url) og blir klikkbare i Slack."
            value={text}
            onChange={(event) => setText(event.target.value)}
            minRows={16}
            readOnly={status !== "ready"}
            error={textError}
          />
        )}
        <HStack gap="space-8" align="center" wrap>
          <PostToSlackButton
            text={text}
            disabled={status !== "ready" || !!textError}
            onFeedback={setFeedback}
          />
          <CopyButton
            copyText={text}
            clipboardItem={() =>
              new ClipboardItem({
                "text/plain": text,
                "text/html": toSlackHtml(text),
              })
            }
            text="Kopier tekst"
            size="small"
            data-color="accent"
            disabled={!text.trim()}
            onClick={() => setFeedback(null)}
          />
          <Button
            variant="secondary"
            size="small"
            onClick={() => setText(generatedText)}
            disabled={text === generatedText}
          >
            Tilbakestill tekst
          </Button>
        </HStack>
        {/* Always mounted, so screen readers announce messages when they appear */}
        <div aria-live="polite">
          {feedback && (
            <InlineMessage status={feedback.status}>
              {feedback.message}
            </InlineMessage>
          )}
        </div>
      </VStack>
    </Box>
  );
};

const TO_BEFORE_FROM_ERROR = "Til-datoen kan ikke være før fra-datoen.";

const getDateError = (validation: RangeValidationT["to"]) => {
  if (validation.isEmpty) {
    return "Velg en dato.";
  }
  if (validation.isInvalid) {
    return "Ugyldig dato. Bruk formatet dd.mm.åååå.";
  }
  if (validation.isBeforeFrom) {
    return TO_BEFORE_FROM_ERROR;
  }
  return undefined;
};
