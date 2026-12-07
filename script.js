
window.initPage = function () {

    // =====================================
    // REMOVE BROKEN GALLERY IMAGES
    // =====================================

    document.querySelectorAll(".gallery-item img").forEach(function (img) {

        // image may have already failed before this script ran
        if (img.complete && img.naturalWidth === 0) {
            var c = img.closest(".col");
            if (c) c.remove();
            return;
        }

        img.addEventListener("error", function () {

            const galleryColumn = img.closest(".col");

            if (galleryColumn) {
                galleryColumn.remove();
            }

        }, { once: true });

    });


    // =====================================
    // RECOMMENDED PROFILE SEARCH
    // =====================================

    const searchInput = document.getElementById("profileSearch");
    const profileCards = document.querySelectorAll(".recommended-col");
    const profileCount = document.getElementById("profileCount");
    const noResults = document.getElementById("noRecommended");

    if (searchInput) {

        function searchProfiles() {

            const searchValue = searchInput.value.toLowerCase().trim();

            let visibleCount = 0;

            profileCards.forEach(function (card) {

                const profileName = card.dataset.search || "";

                const matches = profileName.includes(searchValue);

                card.style.display = matches ? "" : "none";

                if (matches) {
                    visibleCount++;
                }

            });

            if (profileCount) {
                profileCount.textContent =
                    `Showing ${visibleCount} available profiles.`;
            }

            if (noResults) {
                noResults.hidden = visibleCount !== 0;
            }

        }

        searchInput.addEventListener("input", searchProfiles);

    }


    // =====================================
    // GALLERY POPUP IMAGE
    // =====================================

    const galleryPopup = document.getElementById("galleryPopup");

    if (galleryPopup) {

        const popupImage = document.getElementById("galleryPopupImage");
        const popupTitle = document.getElementById("galleryPopupTitle");

        galleryPopup.addEventListener("show.bs.modal", function (event) {

            const clickedItem = event.relatedTarget;

            if (!clickedItem) return;

            const imageSrc = clickedItem.dataset.image;
            const profileName = clickedItem.dataset.name;

            popupImage.src = imageSrc;
            popupImage.alt = profileName + " Photo";

            popupTitle.textContent = profileName;

        });

        galleryPopup.addEventListener("hidden.bs.modal", function () {

            popupImage.src = "";

        });

    }

};
