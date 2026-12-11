import type { Meta, StoryObj } from "@storybook/react-vite";
import React from "react";
import { SparklesIcon } from "@navikt/aksel-icons";
import { Box } from "../primitives/box";
import { HGrid } from "../primitives/grid";
import { HStack, VStack } from "../primitives/stack";
import { Tag } from "../tag";
import { renderStoriesForChromatic } from "../utils/renderStoriesForChromatic";
import {
  LinkCard,
  LinkCardAnchor,
  LinkCardDescription,
  LinkCardFooter,
  LinkCardIcon,
  LinkCardImage,
  LinkCardTitle,
} from "./index";

type Story = StoryObj<typeof LinkCard>;

export default {
  title: "ds-react/LinkCard",
  component: LinkCard,
  parameters: {
    chromatic: { disable: true },
  },
} satisfies Meta<typeof LinkCard>;

export const Title: Story = {
  render: () => (
    <LinkCard>
      <LinkCardTitle>
        <LinkCardAnchor href="/#">Title</LinkCardAnchor>
      </LinkCardTitle>
    </LinkCard>
  ),
};

export const TitleWithMutliline: Story = {
  render: () => (
    <LinkCard style={{ maxWidth: 200 }}>
      <LinkCardTitle>
        <LinkCardAnchor href="/#">
          Lorem ipsum dolor sit amet consectetur adipisicing elit
        </LinkCardAnchor>
      </LinkCardTitle>
    </LinkCard>
  ),
};

const wordBreakTitles = [
  "Se hvordan dekoratoren fungerer på mobil",
  "Søknad om arbeidsavklaringspenger",
  "Økonomisk sosialhjelp og midlertidig botilbud",
  "minoritetsladningsbærerdiffusjonskoeffisientmålingsapparatur",
  /* Same word with soft hyphens (&shy;) */
  "minoritets\u00ADladnings\u00ADbærer\u00ADdiffusjons\u00ADkoeffisient\u00ADmålings\u00ADapparatur",
];

/* Card width = viewport minus Page.Block gutters (16px each side below lg) */
const breakpointCardWidths = [
  { viewport: "320px (xs, smallest supported)", width: 288 },
  { viewport: "375px (xs, common phone)", width: 343 },
  { viewport: "480px (sm)", width: 448 },
];

/**
 * Titles on full-width cards at the smallest viewports, where wrapping is tightest. The last title uses soft hyphens.
 */
export const TitleWordBreaking: Story = {
  render: () => (
    <HStack gap="space-16" align="start" wrap={false}>
      {breakpointCardWidths.map(({ viewport, width }) => (
          <VStack gap="space-8" key={width} style={{ width, flexShrink: 0 }}>
          <p>{viewport}</p>
          {wordBreakTitles.map((title) => (
            <LinkCard key={title}>
              <LinkCardTitle>
                <LinkCardAnchor href="/#">{title}</LinkCardAnchor>
              </LinkCardTitle>
            </LinkCard>
          ))}
        </VStack>
      ))}
    </HStack>
  ),
  parameters: {
    layout: "padded",
    chromatic: { disable: false },
  }
};

export const Description: Story = {
  render: () => (
    <LinkCard>
      <LinkCardTitle>
        <LinkCardAnchor href="/#">Title</LinkCardAnchor>
      </LinkCardTitle>
      <LinkCardDescription>
        Lorem ipsum dolor sit amet consectetur adipisicing elit. Officiis
        placeat eos nesciunt aut quae ad maiores incidunt ducimus veritatis
        velit.
      </LinkCardDescription>
    </LinkCard>
  ),
};

export const DescriptionWithMultiline: Story = {
  render: () => (
    <LinkCard style={{ maxWidth: 200 }}>
      <LinkCardTitle>
        <LinkCardAnchor href="/#">Title</LinkCardAnchor>
      </LinkCardTitle>
      <LinkCardDescription>
        Lorem ipsum dolor sit amet consectetur adipisicing elit.
      </LinkCardDescription>
    </LinkCard>
  ),
};

export const Footer: Story = {
  render: () => (
    <LinkCard>
      <LinkCardTitle>
        <LinkCardAnchor href="/#">Title</LinkCardAnchor>
      </LinkCardTitle>
      <LinkCardFooter>
        <FooterContentDemo />
      </LinkCardFooter>
    </LinkCard>
  ),
};

export const FooterWithMultiline: Story = {
  render: () => (
    <LinkCard style={{ maxWidth: 200 }}>
      <LinkCardTitle>
        <LinkCardAnchor href="/#">Title</LinkCardAnchor>
      </LinkCardTitle>
      <LinkCardFooter>
        <Tag size="small">Tag 1</Tag>
        <Tag size="small">Tag 2</Tag>
        <Tag size="small">Tag 3</Tag>
        <Tag size="small">Tag 4</Tag>
      </LinkCardFooter>
    </LinkCard>
  ),
};

export const DescriptionAndFooter: Story = {
  render: () => (
    <LinkCard>
      <LinkCardTitle>
        <LinkCardAnchor href="/#">Title</LinkCardAnchor>
      </LinkCardTitle>
      <LinkCardDescription>
        Lorem ipsum dolor sit amet consectetur adipisicing elit.
      </LinkCardDescription>
      <LinkCardFooter>
        <HStack gap="space-8">
          <Tag size="small" variant="info">
            Tag 1
          </Tag>
          <Tag size="small" variant="neutral">
            Tag 2
          </Tag>
        </HStack>
      </LinkCardFooter>
    </LinkCard>
  ),
};

export const Icon: Story = {
  render: () => (
    <LinkCard>
      <LinkCardIcon>
        <SparklesIcon fontSize="2rem" />
      </LinkCardIcon>
      <LinkCardTitle>
        <LinkCardAnchor href="/#">Title</LinkCardAnchor>
      </LinkCardTitle>
    </LinkCard>
  ),
};

export const IconWithBackground: Story = {
  render: () => (
    <LinkCard>
      <IconDemo />
      <LinkCardTitle>
        <LinkCardAnchor href="/#">Title</LinkCardAnchor>
      </LinkCardTitle>
    </LinkCard>
  ),
};

export const IconWithDescriptionAndFooter: Story = {
  render: () => (
    <LinkCard>
      <IconDemo />
      <LinkCardTitle>
        <LinkCardAnchor href="/#">Title</LinkCardAnchor>
      </LinkCardTitle>
      <LinkCardDescription>
        Lorem ipsum dolor sit amet consectetur adipisicing elit.
      </LinkCardDescription>
      <LinkCardFooter>
        <FooterContentDemo />
      </LinkCardFooter>
    </LinkCard>
  ),
};

/** Icon placed above the title with `iconPosition="top"`, in medium and small size. */
export const IconTop: Story = {
  render: () => (
    <HGrid gap="space-24" columns="repeat(auto-fit, minmax(300px, 1fr))">
      {(["medium", "small"] as const).map((size) => (
        <LinkCard key={size} iconPosition="top" size={size}>
          <IconDemo />
          <LinkCardTitle>
            <LinkCardAnchor href="/#">Sykepenger</LinkCardAnchor>
          </LinkCardTitle>
          <LinkCardDescription>
            Erstatter inntekten din når du ikke kan jobbe på grunn av sykdom
            eller skade.
          </LinkCardDescription>
          <LinkCardFooter>
            <FooterContentDemo />
          </LinkCardFooter>
        </LinkCard>
      ))}
    </HGrid>
  ),
  parameters: {
    layout: "padded",
  },
};

/** Baseline and centered arrows in narrow and wide cards with the icon on top. */
export const IconTopWithArrowPositions: Story = {
  render: () => (
    <VStack gap="space-24">
      {(["baseline", "center"] as const).map((arrowPosition) => (
        <HStack key={arrowPosition} gap="space-24" align="start">
          {[320, 560].map((width) => (
            <div key={width} style={{ width }}>
              <p>
                {arrowPosition} - {width}px wide
              </p>
              <LinkCard iconPosition="top" arrowPosition={arrowPosition}>
                <IconDemo />
                <LinkCardTitle>
                  <LinkCardAnchor href="/#">Sykepenger</LinkCardAnchor>
                </LinkCardTitle>
                <LinkCardDescription>
                  Lorem ipsum dolor sit amet consectetur adipisicing elit.
                </LinkCardDescription>
              </LinkCard>
            </div>
          ))}
        </HStack>
      ))}
    </VStack>
  ),
  parameters: {
    layout: "padded",
  },
};

export const NoArrow: Story = {
  render: () => (
    <LinkCard arrow={false}>
      <IconDemo />
      <LinkCardTitle>
        <LinkCardAnchor href="/#">Title</LinkCardAnchor>
      </LinkCardTitle>
    </LinkCard>
  ),
};

export const NoArrowWithRichContent: Story = {
  render: () => (
    <LinkCard arrow={false}>
      <IconDemo />
      <LinkCardTitle>
        <LinkCardAnchor href="/#">Title</LinkCardAnchor>
      </LinkCardTitle>
      <LinkCardDescription>
        Lorem ipsum dolor sit amet consectetur adipisicing elit.
      </LinkCardDescription>
      <LinkCardFooter>
        <FooterContentDemo />
      </LinkCardFooter>
    </LinkCard>
  ),
};

export const CenteredArrow: Story = {
  render: () => (
    <LinkCard arrowPosition="center">
      <IconDemo />
      <LinkCardTitle>
        <LinkCardAnchor href="/#">Title</LinkCardAnchor>
      </LinkCardTitle>
    </LinkCard>
  ),
};

export const CenteredArrowWithRichContent: Story = {
  render: () => (
    <LinkCard arrowPosition="center">
      <IconDemo />
      <LinkCardTitle>
        <LinkCardAnchor href="/#">Title</LinkCardAnchor>
      </LinkCardTitle>
      <LinkCardDescription>
        Lorem ipsum dolor sit amet consectetur adipisicing elit.
      </LinkCardDescription>
      <LinkCardFooter>
        <FooterContentDemo />
      </LinkCardFooter>
    </LinkCard>
  ),
};

export const SizeMedium: Story = {
  render: () => (
    <LinkCard size="medium">
      <IconDemo />
      <LinkCardTitle>
        <LinkCardAnchor href="/#">Title</LinkCardAnchor>
      </LinkCardTitle>
      <LinkCardDescription>
        Lorem ipsum dolor sit amet consectetur adipisicing elit.
      </LinkCardDescription>
      <LinkCardFooter>
        <FooterContentDemo />
      </LinkCardFooter>
    </LinkCard>
  ),
};

export const SizeSmall: Story = {
  render: () => (
    <LinkCard size="small">
      <IconDemo />
      <LinkCardTitle>
        <LinkCardAnchor href="/#">Title</LinkCardAnchor>
      </LinkCardTitle>
      <LinkCardDescription>
        Lorem ipsum dolor sit amet consectetur adipisicing elit.
      </LinkCardDescription>
      <LinkCardFooter>
        <FooterContentDemo />
      </LinkCardFooter>
    </LinkCard>
  ),
};

export const Image: Story = {
  render: () => (
    <LinkCard>
      <LinkCardImage>
        <img src="https://picsum.photos/id/237/400" alt="alt-placeholder" />
      </LinkCardImage>
      <LinkCardTitle>
        <LinkCardAnchor href="/#">Title</LinkCardAnchor>
      </LinkCardTitle>
    </LinkCard>
  ),
};

export const ImageWithAspectRatio: Story = {
  render: () => (
    <LinkCard>
      <LinkCardImage aspectRatio="16/10">
        <img
          src="https://picsum.photos/id/237/400"
          alt="alt-placeholder"
          width="400px"
        />
      </LinkCardImage>
      <LinkCardTitle>
        <LinkCardAnchor href="/#">Title</LinkCardAnchor>
      </LinkCardTitle>
    </LinkCard>
  ),
};

export const ImageWithArbitraryAspectRatio: Story = {
  render: () => (
    <LinkCard>
      <LinkCardImage aspectRatio="4/2">
        <img
          src="https://picsum.photos/id/237/400"
          alt="alt-placeholder"
          width="400px"
        />
      </LinkCardImage>
      <LinkCardTitle>
        <LinkCardAnchor href="/#">Title</LinkCardAnchor>
      </LinkCardTitle>
    </LinkCard>
  ),
};

export const ImageWithIcon: Story = {
  render: () => (
    <LinkCard>
      <LinkCardImage aspectRatio="16/10">
        <img
          src="https://picsum.photos/id/237/400"
          alt="alt-placeholder"
          width="400px"
        />
      </LinkCardImage>
      <IconDemo />
      <LinkCardTitle>
        <LinkCardAnchor href="/#">Title</LinkCardAnchor>
      </LinkCardTitle>
    </LinkCard>
  ),
};

export const ImageWithPictureTag: Story = {
  render: () => (
    <LinkCard>
      <LinkCardImage aspectRatio="16/10">
        <picture>
          <source
            srcSet="https://picsum.photos/id/237/400"
            width="400px"
            media="(orientation: portrait)"
          />
          <img
            src="https://picsum.photos/id/231/400"
            alt="alt-placeholder"
            width="400px"
          />
        </picture>
      </LinkCardImage>
      <IconDemo />
      <LinkCardTitle>
        <LinkCardAnchor href="/#">Title</LinkCardAnchor>
      </LinkCardTitle>
    </LinkCard>
  ),
};

export const ImageEmulatingNextjsStatic: Story = {
  render: () => (
    <LinkCard>
      <LinkCardImage aspectRatio="16/10">
        <span
          style={{
            boxSizing: "border-box",
            display: "inline-block",
            overflow: "hidden",
            width: "400px",
            height: "400px",
            background: "none",
            opacity: "1",
            border: "0px",
            margin: "0px",
            padding: "0px",
            position: "relative",
          }}
        >
          <img
            src="https://picsum.photos/id/237/400"
            alt="alt-placeholder"
            decoding="async"
            sizes="100vw"
            style={{
              position: "absolute",
              inset: "0px",
              boxSizing: "border-box",
              padding: "0px",
              border: "none",
              margin: "auto",
              display: "block",
              width: "0px",
              height: "0px",
              minWidth: "100%",
              maxWidth: "100%",
              minHeight: "100%",
              maxHeight: "100%",
              objectFit: "cover",
            }}
          />
        </span>
      </LinkCardImage>
      <IconDemo />
      <LinkCardTitle>
        <LinkCardAnchor href="/#">Title</LinkCardAnchor>
      </LinkCardTitle>
    </LinkCard>
  ),
};

export const ImageEmulatingNextjsFill: Story = {
  render: () => (
    <LinkCard>
      <LinkCardImage aspectRatio="16/10">
        <span
          style={{
            boxSizing: "border-box",
            display: "inline-block",
            overflow: "hidden",
            width: "initial",
            height: "initial",
            background: "none",
            opacity: "1",
            border: "0px",
            margin: "0px",
            padding: "0px",
            position: "absolute",
            inset: "0px",
          }}
        >
          <img
            src="https://picsum.photos/id/866/400"
            alt="alt-placeholder"
            decoding="async"
            sizes="100vw"
            style={{
              position: "absolute",
              inset: "0px",
              boxSizing: "border-box",
              padding: "0px",
              border: "none",
              margin: "auto",
              display: "block",
              width: "0px",
              height: "0px",
              minWidth: "100%",
              maxWidth: "100%",
              minHeight: "100%",
              maxHeight: "100%",
              objectFit: "cover",
            }}
          />
        </span>
      </LinkCardImage>
      <IconDemo />
      <LinkCardTitle>
        <LinkCardAnchor href="/#">Title</LinkCardAnchor>
      </LinkCardTitle>
    </LinkCard>
  ),
};

export const GridWithTitle: Story = {
  render: (...args) => (
    <HGrid gap="space-24" columns="repeat(auto-fit, minmax(300px, 1fr))">
      {Title.render?.(...args)}
      {Title.render?.(...args)}
      {Title.render?.(...args)}
    </HGrid>
  ),
  parameters: {
    layout: "padded",
  },
};

export const GridWithTitleAndMultiline: Story = {
  render: (...args) => (
    <HGrid gap="space-24" columns="repeat(auto-fit, minmax(300px, 1fr))">
      {Title.render?.(...args)}
      <LinkCard>
        <LinkCardTitle>
          <LinkCardAnchor href="/#">
            Title with a rather long text that will most likely wrap across
            multiple lines.
          </LinkCardAnchor>
        </LinkCardTitle>
      </LinkCard>
      {Title.render?.(...args)}
    </HGrid>
  ),
  parameters: {
    layout: "padded",
  },
};

export const GridWithDescriptionAndFooter: Story = {
  render: (...args) => (
    <HGrid gap="space-24" columns="repeat(auto-fit, minmax(300px, 1fr))">
      {DescriptionAndFooter.render?.(...args)}
      {DescriptionAndFooter.render?.(...args)}
      {DescriptionAndFooter.render?.(...args)}
    </HGrid>
  ),
  parameters: {
    layout: "padded",
  },
};

export const GridWithDifferentHeights: Story = {
  render: (...args) => (
    <HGrid gap="space-24" columns="repeat(auto-fit, minmax(300px, 1fr))">
      {DescriptionAndFooter.render?.(...args)}
      <LinkCard size="small">
        <LinkCardTitle>
          <LinkCardAnchor href="/#">
            Lorem ipsum dolor sit amet consectetur adipisicing elit.
          </LinkCardAnchor>
        </LinkCardTitle>
        <LinkCardDescription>
          Lorem ipsum dolor sit amet consectetur adipisicing elit.
        </LinkCardDescription>
        <LinkCardFooter>
          <FooterContentDemo />
        </LinkCardFooter>
      </LinkCard>
      {Title.render?.(...args)}
      {Footer.render?.(...args)}
    </HGrid>
  ),
  parameters: {
    layout: "padded",
  },
};

export const GridWithIcon: Story = {
  render: (...args) => (
    <HGrid gap="space-24" columns="repeat(auto-fit, minmax(300px, 1fr))">
      {Icon.render?.(...args)}
      {Icon.render?.(...args)}
      {Icon.render?.(...args)}
    </HGrid>
  ),
  parameters: {
    layout: "padded",
  },
};

export const GridWithImage: Story = {
  render: (...args) => (
    <HGrid gap="space-24" columns="repeat(auto-fit, minmax(300px, 1fr))">
      {ImageWithAspectRatio.render?.(...args)}
      {ImageWithAspectRatio.render?.(...args)}
      {ImageWithAspectRatio.render?.(...args)}
    </HGrid>
  ),
  parameters: {
    layout: "padded",
  },
};

export const GridWithIconAndDescriptionAndFooter: Story = {
  render: (...args) => (
    <HGrid gap="space-24" columns="repeat(auto-fit, minmax(300px, 1fr))">
      {IconWithDescriptionAndFooter.render?.(...args)}
      {IconWithDescriptionAndFooter.render?.(...args)}
      {IconWithDescriptionAndFooter.render?.(...args)}
    </HGrid>
  ),
  parameters: {
    layout: "padded",
  },
};

export const ColorRole: Story = {
  render: () => (
    <HGrid gap="space-24" columns="repeat(auto-fit, minmax(300px, 1fr))">
      <LinkCard>
        <IconDemo />
        <LinkCardTitle>
          <LinkCardAnchor href="/#">Default color</LinkCardAnchor>
        </LinkCardTitle>
        <LinkCardDescription>
          Lorem ipsum dolor sit amet consectetur adipisicing elit.
        </LinkCardDescription>
        <LinkCardFooter>
          <FooterContentDemo />
        </LinkCardFooter>
      </LinkCard>
      <LinkCard data-color="brand-magenta">
        <IconDemo />
        <LinkCardTitle>
          <LinkCardAnchor href="/#">Brand magenta</LinkCardAnchor>
        </LinkCardTitle>
        <LinkCardDescription>
          Lorem ipsum dolor sit amet consectetur adipisicing elit.
        </LinkCardDescription>
        <LinkCardFooter>
          <FooterContentDemo />
        </LinkCardFooter>
      </LinkCard>
      <LinkCard data-color="brand-beige">
        <IconDemo />
        <LinkCardTitle>
          <LinkCardAnchor href="/#">Brand beige</LinkCardAnchor>
        </LinkCardTitle>
        <LinkCardDescription>
          Lorem ipsum dolor sit amet consectetur adipisicing elit.
        </LinkCardDescription>
        <LinkCardFooter>
          <FooterContentDemo />
        </LinkCardFooter>
      </LinkCard>
    </HGrid>
  ),
  parameters: {
    layout: "padded",
  },
};

/* Chromatic setup */
export const Chromatic = renderStoriesForChromatic({
  Title,
  TitleWithMutliline,
  Description,
  DescriptionWithMultiline,
  Footer,
  FooterWithMultiline,
  DescriptionAndFooter,
  Icon,
  IconWithBackground,
  IconWithDescriptionAndFooter,
  IconTop,
  IconTopWithArrowPositions,
  NoArrow,
  NoArrowWithRichContent,
  CenteredArrow,
  CenteredArrowWithRichContent,
  SizeMedium,
  SizeSmall,
  Image,
  ImageWithAspectRatio,
  ImageWithArbitraryAspectRatio,
  ImageWithIcon,
  ImageEmulatingNextjsFill,
  ImageEmulatingNextjsStatic,
  GridWithTitle,
  GridWithTitleAndMultiline,
  GridWithDescriptionAndFooter,
  GridWithDifferentHeights,
  GridWithIcon,
  GridWithImage,
  GridWithIconAndDescriptionAndFooter,
  ColorRole,
});

export const UUDemo: Story = {
  render: () => (
    <div lang="nb">
      <h1>Demo tittel</h1>
      <h2>
        Demoen består av to ulike måter å bruke LinkCard på. Den første bruker
        en H3 som tittel, og den andre bruker en span. I tillegg er den andre
        demoen i en liste for å emulere realistisk bruk. Selve
        LinkCard-komponenten består av tittel, beskrivelse, ikon og footer.
      </h2>
      <VStack
        as="section"
        gap="space-12"
        aria-label="Demo med LinkCard som har en tittel og beskrivelse. Tittelen er en H2"
      >
        <h2>Demo 1 start</h2>
        <LinkCard>
          <IconDemo />
          <LinkCardTitle as="h3">
            <LinkCardAnchor href="https://aksel.nav.no/">
              Komponent-tittel 1
            </LinkCardAnchor>
          </LinkCardTitle>
          <LinkCardDescription>
            Komponent-description 1. Denne inneholder ofte en del lengre innhold
            som vi ikke ønsker at skal forstyrre skjermleser.
          </LinkCardDescription>
          <LinkCardFooter>
            <FooterContentDemo />
          </LinkCardFooter>
        </LinkCard>
        <LinkCard>
          <IconDemo />
          <LinkCardTitle as="h3">
            <LinkCardAnchor href="https://aksel.nav.no/">
              Komponent-tittel 2
            </LinkCardAnchor>
          </LinkCardTitle>
          <LinkCardDescription>
            Komponent-description 2. Denne inneholder ofte en del lengre innhold
            som vi ikke ønsker at skal forstyrre skjermleser.
          </LinkCardDescription>
          <LinkCardFooter>
            <FooterContentDemo />
          </LinkCardFooter>
        </LinkCard>
        <LinkCard>
          <IconDemo />
          <LinkCardTitle as="h3">
            <LinkCardAnchor href="https://aksel.nav.no/">
              Komponent-tittel 3
            </LinkCardAnchor>
          </LinkCardTitle>
          <LinkCardDescription>
            Komponent-description 3. Denne inneholder ofte en del lengre innhold
            som vi ikke ønsker at skal forstyrre skjermleser.
          </LinkCardDescription>
          <LinkCardFooter>
            <FooterContentDemo />
          </LinkCardFooter>
        </LinkCard>
        <h2>Demo 1 slutt</h2>
      </VStack>
      <br />
      <VStack
        as="section"
        gap="space-12"
        aria-label="Demo med LinkCard som har en tittel og beskrivelse. Tittelen er en span, og ligger i en liste"
      >
        <h2>Demo 2 start</h2>
        <ul>
          <li>
            <LinkCard>
              <IconDemo />
              <LinkCardTitle>
                <LinkCardAnchor href="https://aksel.nav.no/">
                  Komponent-tittel 1
                </LinkCardAnchor>
              </LinkCardTitle>
              <LinkCardDescription>
                Komponent-description 1. Denne inneholder ofte en del lengre
                innhold som vi ikke ønsker at skal forstyrre skjermleser.
              </LinkCardDescription>
              <LinkCardFooter>
                <FooterContentDemo />
              </LinkCardFooter>
            </LinkCard>
          </li>
          <li>
            <LinkCard>
              <IconDemo />
              <LinkCardTitle>
                <LinkCardAnchor href="https://aksel.nav.no/">
                  Komponent-tittel 2
                </LinkCardAnchor>
              </LinkCardTitle>
              <LinkCardDescription>
                Komponent-description 2. Denne inneholder ofte en del lengre
                innhold som vi ikke ønsker at skal forstyrre skjermleser.
              </LinkCardDescription>
              <LinkCardFooter>
                <FooterContentDemo />
              </LinkCardFooter>
            </LinkCard>
          </li>
          <li>
            <LinkCard>
              <IconDemo />
              <LinkCardTitle>
                <LinkCardAnchor href="https://aksel.nav.no/">
                  Komponent-tittel 3
                </LinkCardAnchor>
              </LinkCardTitle>
              <LinkCardDescription>
                Komponent-description 3. Denne inneholder ofte en del lengre
                innhold som vi ikke ønsker at skal forstyrre skjermleser.
              </LinkCardDescription>
              <LinkCardFooter>
                <FooterContentDemo />
              </LinkCardFooter>
            </LinkCard>
          </li>
        </ul>
        <h2>Demo 2 slutt</h2>
      </VStack>
    </div>
  ),
};

/* Utilities */
function FooterContentDemo() {
  return (
    <HStack gap="space-8">
      <Tag size="small" variant="info">
        Tag 1
      </Tag>
      <Tag size="small" variant="neutral">
        Tag 2
      </Tag>
    </HStack>
  );
}

function IconDemo() {
  return (
    <Box
      asChild
      padding="space-8"
      borderRadius="12"
      style={{
        backgroundColor: "var(--ax-bg-moderateA)",
        border: "1px solid var(--ax-border-subtleA)",
      }}
    >
      <LinkCardIcon>
        <SparklesIcon fontSize="2rem" />
      </LinkCardIcon>
    </Box>
  );
}
