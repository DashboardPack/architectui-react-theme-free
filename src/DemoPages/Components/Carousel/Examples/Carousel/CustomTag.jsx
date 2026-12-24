import SimpleCarousel from '../../../../../components/SimpleCarousel';

const items = [1, 2, 3].map((n) => ({ key: n, altText: `Slide ${n}`, caption: `Slide ${n}` }));

const renderSlide = (item) => (
  <div className="bg-black" style={{ height: 500 }}>
    <div className="carousel-caption text-danger">
      <h3>{item.caption}</h3>
      <p>{item.caption}</p>
    </div>
  </div>
);

const CustomExample = () => (
  <SimpleCarousel items={items} renderItem={renderSlide} label="Custom slides" />
);

export default CustomExample;
