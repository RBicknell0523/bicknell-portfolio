import Image, { type ImageProps } from 'next/image';
import type { ProjectImage } from '@/content/projects';

type Props = { image: ProjectImage } & Omit<ImageProps, 'src' | 'alt' | 'width' | 'height' | 'quality'>;

/** A project screenshot. Higher quality than other pictures, so small interface text stays sharp. */
export const Shot = ({ image, ...props }: Props) => <Image src={image.src} alt={image.alt} width={image.width} height={image.height} quality={90} {...props} />;

/** A screenshot in the copper phone frame. The parent's CSS sets its size. */
export const PhoneShot = ({ image }: { image: ProjectImage }) => (
  <div data-phone>
    <div>
      <Shot image={image} sizes="(min-width: 64rem) 24rem, 17rem" />
    </div>
  </div>
);
