"use client";

import NextLink from "next/link";
import type { ComponentProps } from "react";
import { withLang } from "@/lib/i18n/paths";
import { useLang } from "./locale/lang";

/** Next's Link, staying in the visitor's language: on /de pages "/tours" goes to /de/tours. */
export default function Link({ href, ...rest }: ComponentProps<typeof NextLink>) {
  const lang = useLang();
  return <NextLink suppressHydrationWarning href={typeof href === "string" ? withLang(lang, href) : href} {...rest} />;
}
