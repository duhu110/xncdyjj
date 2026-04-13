import { DecorIcon } from "@/components/ui/decor-icon";
import { Button } from "@/components/ui/button";
import { ArrowRightIcon } from "lucide-react";

export function CTASection() {
  return (
    <section className="relative mx-auto flex w-full max-w-5xl flex-col justify-between gap-y-4 px-4 py-8 dark:bg-[radial-gradient(35%_80%_at_25%_0%,--theme(--color-foreground/.08),transparent)]">
      <DecorIcon className="size-4" position="top-left" />
      <DecorIcon className="size-4" position="top-right" />
      <DecorIcon className="size-4" position="bottom-left" />
      <DecorIcon className="size-4" position="bottom-right" />
      <h2 className="text-center font-semibold text-xl md:text-3xl">
        Start for Free Today!
      </h2>
      <p className="text-balance text-center font-medium text-muted-foreground text-sm md:text-base">
        Begin your 6-day free trial today to fully explore and experience all
        the features and benefits we offer.
      </p>
      <div className="flex items-center justify-center gap-2">
        <Button variant="outline">Contact Sales</Button>
        <Button>
          Get Started <ArrowRightIcon data-icon="inline-end" />
        </Button>
      </div>
    </section>
  );
}
