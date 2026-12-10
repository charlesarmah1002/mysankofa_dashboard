import { useEffect, useState } from "react";

export const NewHonoreeForm = () => {
  const [eventImage, setEventImage] = useState("");
  const [imagePreview, setImagePreview] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [imageError, setImageError] = useState("");

  useEffect(() => {
    if (!imagePreview) return;

    return () => URL.revokeObjectURL(imagePreview);
  }, [imagePreview]);

  const setImageFile = (file) => {
    if (!file) return;

    if (!["image/jpeg", "image/gif", "image/png"].includes(file.type)) {
      setImageError("Please upload a JPEG, GIF, or PNG image.");
      return;
    }

    setEventImage(file);
    setImagePreview(URL.createObjectURL(file));
    setImageError("");
  };

  const imageUpload = (e) => {
    setImageFile(e.target.files?.[0]);
  };

  const imageDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    setImageFile(e.dataTransfer.files?.[0]);
  };

  return (
    <>
      <div className="form_container">
        <form action="">
          <div className="form_field">
            <label htmlFor="name">Full Name:</label>
            <input type="text" name="name" id="name" />
          </div>
          <div className="form_field">
            <label htmlFor="bio">Short Bio</label>
            <textarea name="bio" id="bio"></textarea>
          </div>
          <div
            className={`form_field image${isDragging ? " dragging" : ""}`}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={imageDrop}
          >
            <label htmlFor="profile_image" className="image_drop">
              {imagePreview && (
                <img src={imagePreview} alt={`Preview of ${eventImage.name}`} />
              )}
              {!imagePreview && <i className="ri-upload-2-fill"></i>}
              <p>
                {eventImage
                  ? eventImage.name
                  : isDragging
                    ? "Drop image to upload"
                    : "Upload image here"}
                {!eventImage && (
                  <>
                    <br />
                    Type should be jpeg, jpg, gif or png
                  </>
                )}
              </p>
            </label>
            <input
              type="file"
              name="profile_image"
              id="profile_image"
              accept="image/jpeg,image/gif,image/png"
              onChange={imageUpload}
              hidden
            />
          </div>
        </form>
      </div>
    </>
  );
};
