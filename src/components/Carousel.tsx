import * as React from "react";

export interface CarouselProps extends React.HTMLAttributes<HTMLDivElement> {
  items: React.ReactNode[];
  showDots?: boolean;
  showArrows?: boolean;
}

export const Carousel = React.forwardRef<HTMLDivElement, CarouselProps>(
  ({ items, showDots = true, showArrows = true, className, ...rest }, ref) => {
    const [currentIndex, setCurrentIndex] = React.useState(0);

    const goToSlide = (index: number) => {
      setCurrentIndex(index);
    };

    const goToPrevious = () => {
      setCurrentIndex(prev => prev === 0 ? items.length - 1 : prev - 1);
    };

    const goToNext = () => {
      setCurrentIndex(prev => prev === items.length - 1 ? 0 : prev + 1);
    };

    return (
      <div
        {...rest}
        ref={ref}
        className={["carousel", className].filter(Boolean).join(" ")}
      >
        <div className="carousel-content">
          {items[currentIndex]}
        </div>

        {showArrows && (
          <>
            <button onClick={goToPrevious} aria-label="Previous slide">
              Previous
            </button>
            <button onClick={goToNext} aria-label="Next slide">
              Next
            </button>
          </>
        )}

        {showDots && (
          <div className="carousel-dots">
            {items.map((_, index) => (
              <button
                key={index}
                onClick={() => goToSlide(index)}
                aria-label={`Go to slide ${index + 1}`}
              >
                Dot {index + 1}
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }
);
Carousel.displayName = "Carousel";