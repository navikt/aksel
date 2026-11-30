import { createPreviewSecret } from "@sanity/preview-url-secret/create-secret";
import { useState } from "react";
import { useClient, useCurrentUser } from "sanity";
import { PaperplaneIcon } from "@navikt/aksel-icons";
import { BodyLong, Button, Dialog } from "@navikt/ds-react";
import { SANITY_API_VERSION } from "../../sanity.env";
import type { FeedbackT } from "./feedback";
import { NEWSLETTER_SECRET_SOURCE } from "./newsletter-schema";

// pinned @sanity/client 7 but useClient returns v8. maybe bump?
type PreviewSecretClient = Parameters<typeof createPreviewSecret>[0];

/* The website route only exists when the Studio runs inside the website (/admin, /admin-dev) */
const postToSlack = async (
  text: string,
  client: PreviewSecretClient,
  userId?: string,
) => {
  try {
    // prove to the website route that the user is at least a contributor. it has a short expiration time and its a draft
    const { secret } = await createPreviewSecret(
      client,
      NEWSLETTER_SECRET_SOURCE,
      window.location.href,
      userId,
    );
    const response = await fetch("/api/newsletter/slack", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, secret }),
    });
    return response.ok;
  } catch {
    return false;
  }
};

type PostToSlackButtonProps = {
  text: string;
  disabled: boolean;
  onFeedback: (feedback: FeedbackT) => void;
};

export const PostToSlackButton = ({
  text,
  disabled,
  onFeedback,
}: PostToSlackButtonProps) => {
  const [open, setOpen] = useState(false);
  const [posting, setPosting] = useState(false);
  const client = useClient({
    apiVersion: SANITY_API_VERSION,
  }) as unknown as PreviewSecretClient;
  const user = useCurrentUser();

  const post = async () => {
    setPosting(true);
    const posted = await postToSlack(text, client, user?.id);
    setPosting(false);
    setOpen(false);
    onFeedback(
      posted
        ? { status: "success", message: "Sendt til Slack." }
        : { status: "error", message: "Klarte ikke å sende til Slack." },
    );
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Dialog.Trigger onClick={() => onFeedback(null)}>
        <Button
          variant="primary"
          size="small"
          icon={<PaperplaneIcon aria-hidden />}
          disabled={disabled || posting}
        >
          Send til Slack
        </Button>
      </Dialog.Trigger>

      <Dialog.Popup width="small">
        <Dialog.Header>
          <Dialog.Title>Send til Slack?</Dialog.Title>
        </Dialog.Header>
        <Dialog.Body>
          <BodyLong>
            {posting
              ? "Meldingen sendes til Slack. Sendingen fortsetter selv om du lukker vinduet."
              : "Aksel-boten (@aksel3) er klar til å sende meldingen til Slack."}
          </BodyLong>
        </Dialog.Body>
        <Dialog.Footer>
          <Dialog.CloseTrigger>
            <Button variant="secondary">{posting ? "Lukk" : "Avbryt"}</Button>
          </Dialog.CloseTrigger>
          <Button onClick={post} loading={posting}>
            Send
          </Button>
        </Dialog.Footer>
      </Dialog.Popup>
    </Dialog>
  );
};
