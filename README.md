# Primefy

A standalone streetwear storefront demo built with HTML, CSS and JavaScript. It includes eight sample products, product search, a wishlist, size options and a shopping bag. No orders or payments are processed. There is no connection to a Shopify account.

## Try it on your computer

Extract the ZIP first. Open the extracted folder in VS Code. If you use Live Server, right-click `index.html` and select **Open with Live Server**. You can also open `index.html` directly for a quick preview. A local server gives you the most reliable browser storage across pages. No npm install or build is required.

## Publish as a separate GitHub Pages project

1. Go to [Create a repository](https://github.com/new). Choose a name such as `primefy-demo`, choose **Public** and create an empty repository.
2. On the repository's Quick setup screen, select **uploading an existing file**. If there are already files, choose **Add file → Upload files**.
3. Open the extracted folder on your computer. Drag `index.html`, `preview.js`, `README.md` and the entire `assets` folder into the uploader together. Keep `index.html` at the top level of the repository.
4. Select **Commit changes** on the main branch.
5. In this new repository, open **Settings → Pages**. Set **Source** to **Deploy from a branch**, select **main** and **/(root)**, then click **Save**.
6. Once the deployment finishes, use **Visit site** on the Pages screen. The default address is `https://YOUR-USERNAME.github.io/REPOSITORY-NAME/`. Project sites can have a separate repository and still share the same account's GitHub Pages domain.

If you see a 404, check that the deployment succeeded in **Actions**, the repository name in the address is correct, and `index.html` is visible directly on the repository's Code tab. Keep the file names and capitalization unchanged.

## Edit the demo

- `index.html` contains the home page, collection grids, product page templates and the sample catalog. To change a product, search the file for its name and update the matching cards, product details, and catalog data together. Stored prices use centavos, so ₱890 is `89000`.
- `assets/store.css` controls the layout, typography, colors and mobile styling.
- `assets/store.js` handles page controls, search suggestions, the wishlist and bag interactions.
- `preview.js` handles navigation, search, sorting and sample bag data.
- `assets/` contains the images, fonts, font licenses and favicon. To replace an image, keep the filename and file format or edit the references in the HTML.

To publish updates, commit your edits to the new repository's selected Pages branch. Keep credentials, customer data and payment information out of the public repository. Use Shopify for a live store.
