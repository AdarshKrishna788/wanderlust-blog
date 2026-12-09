
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination, Navigation } from "swiper/modules";

import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";

const slides = [
  {
    image: "https://images.unsplash.com/photo-1470770841072-f978cf4d019e",
    title: "Discover the beauty of nature",
    subtitle: "Find your next adventure in the mountains.",
  },
  {
    image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e",
    title: "Escape to paradise",
    subtitle: "Explore breathtaking tropical destinations.",
  },
  {
    image: "https://images.unsplash.com/photo-1519681393784-d120267933ba",
    title: "Adventure awaits",
    subtitle: "Make memories that last a lifetime.",
  },
];

export default function ImageCarousel() {
  return (
    <Swiper
      modules={[Autoplay, Pagination, Navigation]}
      autoplay={{ delay: 4000, disableOnInteraction: false }}
      pagination={{ clickable: true }}
      navigation
      loop
      className="w-full h-[480px] md:h-[600px]"
    >
      {slides.map((slide, index) => (
        <SwiperSlide key={index}>
          <div
            className="relative h-full bg-cover bg-center flex items-center"
            style={{ backgroundImage: `url(${slide.image})` }}
          >
            <div className="absolute inset-0 bg-black/40" />

            <div className="container-custom relative text-white">
              <p className="uppercase tracking-[4px] text-sm mb-5">
                Explore the world
              </p>

              <h1 className="text-4xl md:text-6xl font-bold max-w-3xl leading-tight">
                {slide.title}
              </h1>

              <p className="mt-5 text-lg text-white/90">
                {slide.subtitle}
              </p>
            </div>
          </div>
        </SwiperSlide>
      ))}
    </Swiper>
  );
}
