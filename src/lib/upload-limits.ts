/**
 * Largest image the admin can upload.
 *
 * Netlify caps a request at 6 MB, and uploads grow by about a third on the
 * way there, so 4 MB is the most that reliably gets through. The server-action
 * body limit in next.config.ts is set just above this.
 */
export const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
export const MAX_IMAGE_LABEL = "4 MB";

/**
 * For a file input's onChange: returns the chosen file, or null (and clears
 * the input, with a message) when it is too big to upload.
 */
export function takeImageFile(input: HTMLInputElement): File | null {
  const file = input.files?.[0] ?? null;

  if (file && file.size > MAX_IMAGE_BYTES) {
    const size = (file.size / (1024 * 1024)).toFixed(1);
    window.alert(
      `That photo is ${size} MB. Please choose one under ${MAX_IMAGE_LABEL}, or resize it first (a screenshot of the photo works too).`,
    );
    input.value = "";
    return null;
  }

  return file;
}
