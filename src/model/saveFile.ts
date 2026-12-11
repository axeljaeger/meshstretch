/**
 * Offers the file via the native share sheet where files can be shared
 * (mostly mobile), and falls back to a regular download.
 */
export async function saveFile(blob: Blob, fileName: string) {
	const file = new File([blob], fileName, { type: blob.type });

	if (navigator.canShare?.({ files: [file] })) {
		try {
			await navigator.share({ files: [file], title: fileName });
			return;
		} catch (error) {
			// The user closed the share sheet.
			if (error instanceof DOMException && error.name === 'AbortError') {
				return;
			}
			// Otherwise fall through to the download.
		}
	}

	const url = URL.createObjectURL(blob);
	const link = document.createElement('a');
	link.href = url;
	link.download = fileName;
	link.click();
	// Give the browser a moment to start the download before revoking.
	setTimeout(() => URL.revokeObjectURL(url), 1000);
}
