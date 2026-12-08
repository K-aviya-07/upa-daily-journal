export async function classifyFood(file: File): Promise<string[]> {
  const { ImageClassifier, FilesetResolver } = await import(
    "@mediapipe/tasks-vision"
  );
  const img = new Image(),
    url = URL.createObjectURL(file);
  try {
    img.src = url;
    await img.decode();
    const canvas = document.createElement("canvas"),
      scale = Math.min(1, 640 / Math.max(img.width, img.height));
    canvas.width = Math.max(1, Math.round(img.width * scale));
    canvas.height = Math.max(1, Math.round(img.height * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) throw Error("The browser could not read this picture.");
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const files = await FilesetResolver.forVisionTasks("/food-runtime");
    const model = await ImageClassifier.createFromOptions(files, {
      baseOptions: {
        modelAssetPath: "/models/food-v1.tflite",
        delegate: "CPU",
      },
      displayNamesLocale: "en",
      maxResults: 5,
      runningMode: "IMAGE",
    });
    try {
      return model
        .classify(canvas)
        .classifications[0].categories.map(
          (c) => c.displayName || c.categoryName,
        )
        .filter((n) => n && !n.startsWith("/") && !n.startsWith("__"))
        .slice(0, 3);
    } finally {
      model.close();
    }
  } finally {
    URL.revokeObjectURL(url);
  }
}
