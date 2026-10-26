'use client';

import SectionHeader from '@/components/ui/SectionHeader';
import { testimonials } from '@/data/home';

import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Pagination } from 'swiper/modules';

import 'swiper/css';
import 'swiper/css/pagination';

export default function Testimonials() {
  return (
    <section className="section">
      <div className="inner">
        <SectionHeader
          label="What Educators Are Saying"
          title="Trusted by Clinical Faculty and Hospital Leaders"
        />

        <Swiper
          modules={[Autoplay, Pagination]}
          loop
          spaceBetween={24}
          pagination={{
            clickable: true,
            el: '.test-dots',
          }}
          autoplay={{
            delay: 3500,
            disableOnInteraction: false,
            pauseOnMouseEnter: true,
          }}
          breakpoints={{
            0: {
              slidesPerView: 1,
            },
            640: {
              slidesPerView: 1.3,
            },
            768: {
              slidesPerView: 2,
            },
            1100: {
              slidesPerView: 3,
            },
          }}
        >
          {testimonials.map((t, i) => (
            <SwiperSlide key={`${t.org}-${i}`}>
              <figure className="test-card">
                <div className="test-top">
                  <span className="test-org">
                    <i
                      className="fa-solid fa-building-columns"
                      style={{ marginRight: 5 }}
                    />
                    {t.org}
                  </span>

                  <span className="test-quote-mark">
                    <i className="fa-solid fa-quote-left" />
                  </span>
                </div>

                <blockquote className="test-body">
                  {t.body}
                </blockquote>

                <figcaption className="test-attr">
                  <div
                    className="test-av"
                    style={{ background: t.avatarBg }}
                  >
                    {t.initials}
                  </div>

                  <div>
                    <div className="test-name">{t.name}</div>
                    <div className="test-role">{t.role}</div>
                  </div>
                </figcaption>
              </figure>
            </SwiperSlide>
          ))}
        </Swiper>

        {/* Pagination dots rendered outside swiper for easier styling */}
        <div className="test-dots" />
      </div>
    </section>
  );
}