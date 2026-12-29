import React from 'react';
import { useHub } from '@/components/hub/HubProvider';
import VideoPlayerCard from '@/components/hub/VideoPlayerCard';
import { PAGE, PageHeader } from '@/components/hub/common';

export default function VideoLibrary() {
  const { videos } = useHub();
  const groups = [
    { title: 'Available now', list: videos.filter((v) => v.source) },
    { title: 'Coming soon', list: videos.filter((v) => !v.source) },
  ];
  return (
    <div className={PAGE}>
      <PageHeader title="Video Library">
        Watch and replay demonstrations at your own pace. Videos load only when you ask for them, and some are hosted on YouTube.
      </PageHeader>
      {groups.map(
        ({ title, list }) =>
          list.length > 0 && (
            <section key={title} className="mb-10">
              <h2 className="text-xl mb-4">{title}</h2>
              <div className="grid md:grid-cols-2 gap-5 items-start">
                {list.map((video) => (
                  <div key={video.id} id={video.id} className="scroll-mt-20">
                    <VideoPlayerCard video={video} />
                  </div>
                ))}
              </div>
            </section>
          )
      )}
    </div>
  );
}
