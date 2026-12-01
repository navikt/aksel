import { stegaClean } from "next-sanity";
import { useId } from "react";
import { BodyLong, Box, ReadMore, VStack } from "@navikt/ds-react";
import type { ExtractPortableComponentProps } from "@/app/_sanity/types";
import { urlForImage } from "@/app/_sanity/utils";
import styles from "./Video.module.css";
import { VideoPlayer } from "./VideoPlayer";

function Video(props: ExtractPortableComponentProps<"video">) {
  const { webm, fallback, alt, caption, transkripsjon, track } = props.value;

  const transcriptId = useId();

  if ((!webm?.url && !fallback?.url) || !alt) {
    return null;
  }

  const imageUrl = urlForImage(props.value?.poster)
    ?.width(1280)
    .height(720)
    .fit("crop")
    .url();

  /* https://www.w3.org/WAI/PF/HTML/wiki/Media_Alt_Technologies#1:_Use_.40aria-label_for_the_text_description_of_player */
  return (
    <VStack gap="space-8" data-block-margin="space-28">
      <VideoPlayer
        alt={alt}
        className={styles.video}
        title={alt}
        playsInline
        controls
        loop
        aria-describedby={transkripsjon ? transcriptId : undefined}
        poster={imageUrl}
        preload="metadata"
        crossOrigin="anonymous" // Needed for the <track>
      >
        {webm.url && (
          <source
            src={webm.url}
            type={`video/${stegaClean(webm?.extension)}`}
          />
        )}
        {fallback.url && (
          <source
            src={fallback.url}
            type={`video/${stegaClean(fallback.extension)}`}
          />
        )}
        {track && <track kind="captions" srcLang="no" src={track} />}
      </VideoPlayer>
      {caption && (
        <Box asChild paddingInline="space-16">
          <BodyLong as="figcaption">{caption}</BodyLong>
        </Box>
      )}
      {transkripsjon && (
        <Box asChild paddingInline="space-16">
          <ReadMore header="Transkripsjon">
            <div id={transcriptId}>
              {transkripsjon.split("\n\n").map((paragraph, i, array) => (
                <BodyLong key={paragraph} spacing={i < array.length - 1}>
                  {paragraph}
                </BodyLong>
              ))}
            </div>
          </ReadMore>
        </Box>
      )}
    </VStack>
  );
}

export { Video };
