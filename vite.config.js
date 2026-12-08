import { defineConfig } from "vite";

export default defineConfig({
  build: {
    rolldownOptions: {
      input: {
        main: "index.html",
        register: "register.html",
        login: "login.html",
        listing: "listing.html",
        profile: "profile.html",
        editProfile: "edit-profile.html",
        create: "create.html",
        editListing: "edit-listing.html",
      },
    },
  },
});
