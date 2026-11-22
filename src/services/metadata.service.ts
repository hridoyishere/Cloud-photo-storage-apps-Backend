export interface PhotoMetadata {
  cameraMake: string | null;
  cameraModel: string | null;
  lensModel: string | null;

  latitude: number | null;
  longitude: number | null;

  dateTaken: Date | null;

  width: number | null;
  height: number | null;
  orientation: number | null;

  iso: number | null;
  aperture: number | null;
  shutterSpeed: number | null;
  focalLength: number | null;
}

export const extractPhotoMetadata = async (
  buffer: Buffer
): Promise<PhotoMetadata> => {
  const emptyMetadata: PhotoMetadata = {
    cameraMake: null,
    cameraModel: null,
    lensModel: null,

    latitude: null,
    longitude: null,

    dateTaken: null,

    width: null,
    height: null,
    orientation: null,

    iso: null,
    aperture: null,
    shutterSpeed: null,
    focalLength: null,
  };

  try {
    const exifr = eval("require")("exifr") as {
      parse: (input: Buffer) => Promise<Record<string, any> | null>;
    };
    const data = await exifr.parse(buffer);

    if (!data) return emptyMetadata;

    return {
      cameraMake: data.Make ?? null,
      cameraModel: data.Model ?? null,
      lensModel: data.LensModel ?? null,

      latitude: data.latitude ?? null,
      longitude: data.longitude ?? null,

      dateTaken:
        data.DateTimeOriginal instanceof Date
          ? data.DateTimeOriginal
          : null,

      width: data.ExifImageWidth ?? data.ImageWidth ?? null,
      height: data.ExifImageHeight ?? data.ImageHeight ?? null,
      orientation: data.Orientation ?? null,

      iso: data.ISO ?? null,
      aperture: data.FNumber ?? null,
      shutterSpeed: data.ExposureTime ?? null,
      focalLength: data.FocalLength ?? null,
    };
  } catch (error) {
    console.error("EXIF extraction error:", error);
    return emptyMetadata;
  }
};