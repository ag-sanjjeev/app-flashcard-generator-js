/*
 ________________________________________________
(             Flashcard Generator              ()
\-----------------------------------------------\
|                                               |
|   Copyright 2025 ag-sanjjeev                  |
|                                               |
|-----------------------------------------------|
|   The source code is licensed under           |
|   MIT-style License.                          |
|                                               |
|-----------------------------------------------|
|                                               |
|   The usage, permission and condition         |
|   are applicable to this source code          |
|   as per license.                             |
|                                               |
|-----------------------------------------------|
|                                               |
|   That can be found in LICENSE file           |
|   or at https://opensource.org/licenses/MIT.  |
(_______________________________________________(

*/

/**
 * Loads and makes templates selectable within a specified DOM element.
 * It also adds the unique CSS for each template into the document head.
 * @param {HTMLElement} containerElement The DOM element to load templates into.
 */
function loadSelectableTemplates(containerElement) {
  const $container = $(containerElement);
  $container.empty(); // Clear any existing content

  // Loop through each template to create a selectable option
  flashcardTemplates.forEach(function(template) {
    // Generate a clean and valid ID by replacing spaces and invalid characters with hyphens
    const templateId = template.title.toLowerCase().replace(/\s/g, '-').replace(/[^a-z0-9-]/g, '');

    // Add the template's style code to the document head
    const styleId = `style-${templateId}`;
    if (!$(`#${styleId}`).length) {
      $('<style>', {
        id: styleId,
        html: template.style
      }).appendTo('head');
    }

    // Create the outer wrapper for the selectable card
    const $templateWrapper = $('<div>')
      .addClass('template-option')
      .attr('data-template-id', templateId)
      .html(template.design);

    // Append the template wrapper to the container
    $container.append($templateWrapper);
      
    const $flashcard = $templateWrapper.find('.flashcard');
    fitIntoContainer($flashcard, $templateWrapper);
  });

  // Add a click handler to make templates selectable
  $container.on('click', '.template-option', function() {
    // Remove the 'selected' class from all other options
    $container.find('.template-option').removeClass('selected');
    
    // Add the 'selected' class to the clicked option
    $(this).addClass('selected');

    const selectedId = $(this).data('template-id');
    console.log('Selected template ID:', selectedId);
  });
}

/**
 * Loads a flashcard template into the customization area.
 * This function first checks if a customized version of the template exists in local storage.
 * If a custom version is found, it loads that, including any custom CSS styles and fonts.
 * If not, it loads the default template design.
 *
 * @param {string} templateId The unique ID of the template to load.
 */
function loadTemplateForCustomization(templateId) {
  // Get a reference to the customization container element
  const $customizationForm = $('#customization-container');
  if ($customizationForm.length === 0) {
    console.error('The #customization-container element was not found.');
    return;
  }

  // First, check if a customized version of this template exists in local storage
  const customData = getCustomizedTemplate(templateId);

  // Create the outer wrapper for the selectable card
  const $templateWrapper = $('<div>')
    .addClass('flashcard-wrapper');

  if (customData) {
    // If a customized version exists, load its HTML and CSS
    $customizationForm.html($templateWrapper.html(customData.html));
    $customizationForm.find('.flashcard').attr('style', customData.style);

    // Find and load any custom fonts from the loaded elements
    $customizationForm.find('.element').each(function() {
      const fontFamily = $(this).css('font-family');
      if (fontFamily) {
        // Extract the font name from the style property
        const fontName = fontFamily.replace(/['"]/g, '').split(',')[0].trim();
        if (fontName) {
          const fontUrl = `https://fonts.googleapis.com/css2?family=${fontName.replace(/\s/g, '+')}&display=swap`;
          
          // Check if the font is already loaded before adding the link
          if ($(`link[href*="${encodeURIComponent(fontName)}"]`).length === 0) {
            $('<link>', {
              rel: 'stylesheet',
              href: fontUrl
            }).appendTo('head');
          }
        }
      }
    });

    console.log(`Loaded customized template for ID: ${templateId}`);
  } else {
    // If no custom version is found, load the default template design
    const selectedTemplate = flashcardTemplates.find(template =>
      template.title.toLowerCase().replace(/\s/g, '-').replace(/[^a-z0-9-]/g, '') === templateId
    );

    if (selectedTemplate) {
      $customizationForm.html($templateWrapper.html(selectedTemplate.design));      
      console.log(`Loaded default template for ID: ${templateId}`);
    } else {
      console.error(`Template with ID "${templateId}" not found.`);
    }
  }

  // scale selected template flashcard
  const $flashcard = $templateWrapper.find('.flashcard'); 
  fitIntoContainer($flashcard, $templateWrapper);

  // Find all elements with a data-key attribute in the selected template
  const keys = $customizationForm.find('[data-key]').map(function() {
    return `"${$(this).data('key')}": "..."`;
  }).get().join(', ');

  // Create the placeholder string
  const placeholderString = keys.length > 0 ? `[ { ${keys} }, ... ]` : '[]';

  // Update the textarea's placeholder attribute
  $('#bulkDataInput').attr('placeholder', placeholderString);

  // Show the customize card button after a template is loaded
  $('#customizeCardBtn-container').show();
}

/**
 * Resets the customization for a given template ID.
 * It removes the saved data from local storage and reloads the default template.
 * @param {string} templateId The ID of the template to reset.
 */
function resetCustomization(templateId) {
  // Remove the customized version from local storage
  localStorage.removeItem(`custom-template-${templateId}`);
  console.log(`Customization for "${templateId}" has been reset.`);
  
  // Reload the default template into the customization form
  loadTemplateForCustomization(templateId);
}

/**
 * Scales a flashcard to fit within its wrapper container while maintaining its aspect ratio.
 * @param {jQuery} $flashcard The jQuery object of the flashcard element to scale.
 * @param {jQuery} $wrapper The jQuery object of the wrapper element that the flashcard should fit inside.
 */
function fitIntoContainer($flashcard, $wrapper) {
  // Check if both the flashcard and wrapper elements exist. If not, log an error and exit.
  if ($flashcard.length === 0 || $wrapper.length === 0) {
    console.error("The flashcard / wrapper could not be found.");
    return;
  }  
  
  // Get the original, unscaled dimensions of the flashcard, including padding and border.
  const templateWidth = $flashcard.outerWidth();
  const templateHeight = $flashcard.outerHeight();
  
  // Get the current dimensions of the wrapper. These are the dimensions the flashcard must fit into.
  const wrapperWidth = $wrapper.width();
  const wrapperHeight = $wrapper.height();

  // Safety check to prevent errors. If any dimension is zero, scale the flashcard to a small size
  // and exit to avoid division by zero.
  if (templateWidth === 0 || templateHeight === 0 || wrapperWidth === 0 || wrapperHeight === 0) {
      $flashcard.css('transform', 'scale(0.1)'); // Scale to a tiny, visible size
      return;
  }

  // Calculate the scale factor. This is the core logic: it finds the smaller of the two ratios
  // (wrapper width / flashcard width) and (wrapper height / flashcard height). Using the minimum
  // ensures that the flashcard will fit completely within the wrapper without overflowing.
  const scaleFactor = Math.min(wrapperWidth / templateWidth, wrapperHeight / templateHeight);

  // Apply the calculated scale factor to the flashcard using a CSS transform.
  $flashcard.css('transform', `scale(${scaleFactor})`);
}

/**
 * Generates flashcards for the preview container.
 * This function checks the bulk data input field to determine whether to generate a single flashcard
 * from the customized template or multiple flashcards from a JSON data array.
 */
function generateFlashcards() {
  // Get a reference to the flashcard template from the customization area.
  const $customCard = $('#customization-container').find('.flashcard');
  
  // If no template is found, log a warning and exit.
  if ($customCard.length === 0) {
      console.warn('No flashcard template selected to generate from.');
      return;
  }

  // Get the trimmed value from the bulk data textarea.
  const bulkData = $('#bulkDataInput').val().trim();
  const $previewContainer = $('#preview-container');
  // Clear any existing flashcards from the preview container.
  $previewContainer.empty();

  // Check if the bulk data is empty.
  if (bulkData === '') {
    // Case 1: Bulk data is empty. Clone the customized template.
    const $clonedCard = $customCard.clone();
    $clonedCard.removeClass('selected-element'); // Remove the highlighting class
    
    // Create the wrapper for the cloned card before appending
    const $wrapper = $('<div class="flashcard-wrapper"></div>');
    $wrapper.append($clonedCard);
    // Append the wrapped flashcard to the preview container.
    $previewContainer.append($wrapper);
    
    // Scale the cloned card to fit the preview container
    // fitIntoContainer($clonedCard, $wrapper);
  } else {
    // Case 2: Bulk data is present. Generate cards from JSON.
    try {
      // Parse the JSON data from the input field.
      const dataArray = JSON.parse(bulkData);
      
      // Validate that the parsed data is a non-empty array.
      if (!Array.isArray(dataArray) || dataArray.length === 0) {
        alert('Invalid JSON format: Expected a non-empty array of objects.');
        return;
      }
      
      // Iterate over each object in the data array.
      dataArray.forEach(dataItem => {
        // Clone the customized template for each data item.
        const $newCard = $customCard.clone();
        $newCard.removeClass('selected-element'); // Remove highlighting
                          
        // Find elements with a 'data-key' attribute and update their text content.
        $newCard.find('[data-key]').each(function() {
          const key = $(this).data('key');
          if (dataItem[key] !== undefined) {
            $(this).text(dataItem[key]);
          }
        });

        // Create the wrapper for the cloned card before appending
        const $wrapper = $('<div class="flashcard-wrapper"></div>');
        $wrapper.append($newCard);
        
        // Add the new card to the preview container
        $previewContainer.append($wrapper);
        
        // Scale the new card to fit the preview container
        // fitIntoContainer($newCard, $wrapper);
      });
    } catch (e) {
      // Catch and handle any errors during JSON parsing.
      alert('Invalid JSON format in Bulk Data: Please check your syntax.');
      console.error(e);
      return;
    }
  }
}

/**
 * Populates the filename selection dropdown with values from the flashcard.
 * This function finds all elements on the flashcard with a 'data-key' attribute
 * and uses their key and text content to create options in the dropdown.
 *
 * @param {jQuery} $card The jQuery object of the flashcard to inspect.
 */
function populateFilenameDropdown($card) {
  // Get a reference to the filename dropdown element
  const $select = $('#fileNameSelect');
  // Clear any existing options in the dropdown
  $select.empty();
  // Add a default, disabled option as a placeholder
  $select.append($('<option disabled selected value="">Select filename...</option>'));
  // Find all elements with a 'data-key' attribute on the flashcard
  $card.find('[data-key]').each(function() {
    // Get the key from the data-attribute (for the option's text)
    const text = $(this).data('key').trim();
    // Get the text content of the element (for the option's value)
    const value = $(this).text().trim();
    // If a data-key exists, add an option to the dropdown
    if (text) {
      $select.append($('<option>', {
        value: value,
        text: text
      }));
    }
  });
}

/**
 * Converts a hexadecimal color code to an RGBA color string.
 * This is useful for applying colors with a transparency (alpha) value.
 * @param {string} hex A 6-digit hexadecimal color code (e.g., '#RRGGBB').
 * @param {number} alpha A number between 0 and 1 representing the opacity.
 * @returns {string} The RGBA color string (e.g., 'rgba(255, 255, 255, 0.5)').
 */
function hexToRgba(hex, alpha) {
    // If no hex value is provided, return an empty string
    if (!hex) return '';
    
    // Extract the red, green, and blue components from the hex string and convert them to base-16 integers
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    
    // Return the final RGBA color string
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/**
 * Converts an RGBA or HEX color string to a hexadecimal and alpha object.
 * This is useful for populating form inputs like color pickers which use hexadecimal values
 * and a separate slider for alpha (transparency).
 *
 * @param {string} rgba The input color string (e.g., "rgba(255, 0, 150, 0.5)" or "#ff0096").
 * @returns {object} An object containing the hexadecimal color string and the alpha value.
 */
function rgbaToHex(rgba) {
  // If the color is transparent or not provided, return black with 0 alpha
  if (!rgba || rgba === 'transparent') {
    return { hex: '#000000', alpha: 0 };
  }
  
  // If the color is already in hex format, assume full opacity (alpha = 1)
  if (rgba.startsWith('#')) {
    return { hex: rgba, alpha: 1 };
  }

  // Use a regular expression to parse the RGBA string into its components
  const parts = rgba.match(/^rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*(\d*\.?\d+))?\)$/);
  if (!parts) {
    // If the format is invalid, return a default black color with full opacity
    return { hex: '#000000', alpha: 1 };
  }

  // Convert the RGB decimal values to a 2-digit hexadecimal string
  const r = parseInt(parts[1]).toString(16).padStart(2, '0');
  const g = parseInt(parts[2]).toString(16).padStart(2, '0');
  const b = parseInt(parts[3]).toString(16).padStart(2, '0');
  
  // Extract the alpha value, defaulting to 1 if it's not present
  const alpha = parts[4] ? parseFloat(parts[4]) : 1;

  // Return the combined hex and alpha values
  return {
    hex: `#${r}${g}${b}`,
    alpha: alpha
  };
}

/**
 * Saves the HTML and computed CSS of a customized flashcard to local storage.
 * It now captures the entire outer HTML of the flashcard.
 * @param {string} templateId The ID of the template being customized.
 * @param {jQuery} $customCard The jQuery object of the customized flashcard.
 */
function setCustomizedTemplate(templateId, $customCard) {
  // Get the element's entire outer HTML, including its own tag
  const htmlContent = $customCard.prop('outerHTML');

  // Get all computed styles for the card (this was already correct)
  // Note: This captures inline styles. For styles from CSS rules, a different approach would be needed.
  const styleContent = $customCard.get(0).style.cssText;
  
  // Create an object to store the template data
  const customTemplateData = {
    html: htmlContent,
    style: styleContent
  };
  
  // Save the data to local storage using the templateId as the key
  localStorage.setItem(`custom-template-${templateId}`, JSON.stringify(customTemplateData));
  console.log(`Custom template "${templateId}" saved successfully.`);
}

/**
 * Retrieves a customized flashcard template from local storage.
 * It uses a unique key based on the templateId to find the stored data.
 *
 * @param {string} templateId The ID of the template to retrieve.
 * @returns {object|null} The customized template data as a parsed JSON object, or null if not found.
 */
function getCustomizedTemplate(templateId) {
  // Try to get the item from local storage using a unique key
  const customTemplateData = localStorage.getItem(`custom-template-${templateId}`);
  
  // Check if any data was found
  if (customTemplateData) {
    console.log(`Custom template "${templateId}" loaded successfully.`);
    // Parse the JSON string back into a JavaScript object and return it
    return JSON.parse(customTemplateData);
  }
  
  // If no data was found, log a warning and return null
  console.warn(`Custom template "${templateId}" not found in local storage.`);
  return null;
}