import type { Metadata } from "next";
import MediaContent from "@/components/dashboard/MediaContent";
import PageHeader from "@/components/ui/PageHeader";

// "/dashboard/media": the Media Library.
export const metadata: Metadata = { title: "Media library" };

export default function MediaPage() {
  return (
    <>
      <PageHeader
        title="Media library"
        description="Your logos and photos, ready to use on any of your websites. Private to your account: up to 300 pictures, 5 MB each."
      />
      <MediaContent />
    </>
  );
}
