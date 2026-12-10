import { useState } from "react";
import { Popup } from "../../Components/Popup";
import { NewHonoreeForm } from "../../Forms/RoyalHonorees/NewHonoreeForm";

export const RoyalHonorees = () => {
  const [activePopup, setActivePopup] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");

  return (
    <>
      <div id="page_container">
        <nav className="header">
          <div className="action_buttons">
            <button
              className="add_button"
              onClick={() => setActivePopup("new")}
            >
              <i className="ri-add-circle-line"></i>
              <span>Create Honoree</span>
            </button>
          </div>
        </nav>

        <div className="honoree_container">
          <div className="honoree">
            <div className="image_container">
              <img src="" alt="" />
            </div>
            <div className="content">
              <h3>Name</h3>
              <p>Designation</p>
            </div>
          </div>
        </div>
      </div>

      {/* Pop-up */}
      <Popup
        isOpen={activePopup === "new"}
        onClose={() => setActivePopup(null)}
        title="Add New Honoree"
      >
        <NewHonoreeForm onError={setErrorMessage} />
      </Popup>
    </>
  );
};
