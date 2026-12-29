import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useHub } from '@/components/hub/HubProvider';
import VideoPlayerCard from '@/components/hub/VideoPlayerCard';
import { PAGE, PageHeader } from '@/components/hub/common';

export default function VideoLibrary() {
  const { modules, videos } = useHub();
  const { hash } = useLocation();

  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash]);

  const groups = [
    ...modules.map((m) => ({ title: `Module ${m.number}: ${m.title}`, list: videos.filter((v) => v.moduleId === m.id) })),
    { title: 'More videos', list: videos.filter((v) => !v.moduleId) },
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
