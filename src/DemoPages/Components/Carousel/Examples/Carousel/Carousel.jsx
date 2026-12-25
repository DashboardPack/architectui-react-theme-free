import React from 'react';
import SimpleCarousel from '../../../../../components/SimpleCarousel';
import image1 from '../../../../../assets/utils/images/dropdown-header/abstract1.jpg';
import image2 from '../../../../../assets/utils/images/dropdown-header/abstract2.jpg';
import image3 from '../../../../../assets/utils/images/dropdown-header/abstract3.jpg';

const items = [
  {
    key: 1,
    src: image1,
    altText: 'Slide 1',
    caption: 'Slide 1',
  },
  {
    key: 2,
    src: image2,
    altText: 'Slide 2',
    caption: 'Slide 2',
  },
  {
    key: 3,
    src: image3,
    altText: 'Slide 3',
    caption: 'Slide 3',
  },
];

const CarouselDefault = () => <SimpleCarousel items={items} label="Basic example" />;

export default CarouselDefault;
