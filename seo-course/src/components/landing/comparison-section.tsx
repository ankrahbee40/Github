"use client";

import { motion } from "framer-motion";
import { OldVsNewToggle } from "@/components/course/old-vs-new-toggle";

export function ComparisonSection() {
  return (
    <section className="bg-muted/30">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">Old SEO vs Modern SEO</h2>
          <p className="text-muted-foreground max-w-xl mx-auto">
            Toggle between old-school tactics and modern strategies to see how dramatically SEO has evolved.
            What worked in 2015 can get you penalized in 2026.
          </p>
        </div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-3xl mx-auto"
        >
          <OldVsNewToggle />
        </motion.div>
      </div>
    </section>
  );
}
