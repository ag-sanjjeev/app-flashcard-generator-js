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

// Global Variables
let $currentFlashcard = null; // Stores a reference to the flashcard currently being customized.
let $selectedFlashcard = null; // Stores a reference to the flashcard that is clicked in the preview gallery, typically for download.
let isDownloadCancelled = false; // Global flag to control the download cancellation

// Onload Event Listener
$(document).ready(function() {
  
  // Get the DOM element where templates will be loaded
  const templateContainer = $('#template-container');
  // Load the templates
  loadSelectableTemplates(templateContainer);
  
  // Event listener for clicking on a flashcard template
  $('#template-container').on('click', '.template-option', function() {
    // Get the unique ID of the clicked template from its data-attribute
    const selectedId = $(this).data('template-id');
    // Call a function to load the selected template into the customization area
    loadTemplateForCustomization(selectedId);
  });

  // New Event handler for clicking the "Customize Card" button
  $('#customizeCardBtn').on('click', function() {
    // Find the flashcard element inside the customization container and store it.
    $currentFlashcard = $('#customization-container').find('.flashcard');

    // Check if a flashcard element was found.
    if ($currentFlashcard.length === 0) {
      // If no flashcard is present, log a warning message to the console.
      console.warn('No flashcard found to customize.');
      // Exit the function to prevent further actions.
      return;
    }
    
    // Get current card properties
    const currentBackgroundColor = $currentFlashcard.css('background-color'); // Retrieve the current background color of the flashcard.
    const currentPadding = parseInt($currentFlashcard.css('padding')); // Get the current padding and convert it to an integer.
    const currentWidth = parseInt($currentFlashcard.css('width')); // Retrieve the current width and convert it to an integer.
    const currentHeight = parseInt($currentFlashcard.css('height')); // Retrieve the current height and convert it to an integer.
    const currentBorderWidth = parseInt($currentFlashcard.css('border-width')); // Get the current border width and convert it to an integer.
    const currentBorderRadius = parseInt($currentFlashcard.css('border-radius')); // Get the current border radius and convert it to an integer.
    const currentBorderStyle = $currentFlashcard.css('border-style'); // Retrieve the current border style.
    const currentBorderColor = $currentFlashcard.css('border-color'); // Retrieve the current border color.

    // Populate the modal form with current values
    // Converts the card's current background color from RGBA to hex and alpha, and populates the corresponding form inputs.
    const { hex: bgColorHex, alpha: bgColorAlpha } = rgbaToHex(currentBackgroundColor); 
    $('#cardBackgroundColor').val(bgColorHex); 
    $('#cardBackgroundColorAlpha').val(bgColorAlpha);
    // Populates the padding input field. Checks if the current padding value is a valid number; if not, it sets the input to an empty string.
    $('#cardPadding').val(isNaN(currentPadding) ? '' : currentPadding);
    $('#cardWidth').val(isNaN(currentWidth) ? '' : currentWidth); // Populates the width input field, with a similar check for a valid number.
    $('#cardHeight').val(isNaN(currentHeight) ? '' : currentHeight); // Populates the height input field, with a similar check for a valid number.
    $('#cardBorderWidth').val(isNaN(currentBorderWidth) ? '' : currentBorderWidth); // Populates the border width input field, with a similar check for a valid number.
    $('#cardBorderRadius').val(isNaN(currentBorderRadius) ? '' : currentBorderRadius); // Populates the border radius input field, with a similar check for a valid number.
    $('#cardBorderStyle').val(currentBorderStyle); // Populates the border style dropdown with the current value.
    
    // Destructure the hex and alpha values from the RGBA color of the current border
    const { hex: borderColorHex, alpha: borderColorAlpha } = rgbaToHex(currentBorderColor);
    $('#cardBorderColor').val(borderColorHex); // Set the value of the color input for the border to the extracted hex value
    $('#cardBorderColorAlpha').val(borderColorAlpha); // Set the value of the alpha input for the border to the extracted alpha value

    // Create a new Bootstrap modal instance for the customization modal
    const modal = new bootstrap.Modal(document.getElementById('customizeCardModal'));
    modal.show(); // Show the customization modal to the user
  });

  // New Event handler for the "Apply" button in the card customization modal
  $('#applyCardChangesBtn').on('click', function() {
    // Exit the function if no flashcard is currently being edited
    if (!$currentFlashcard) return;

    // Get new values from the form
    // Get the hexadecimal and alpha (transparency) values for the card's background color
    const newBackgroundColorHex = $('#cardBackgroundColor').val();
    const newBackgroundColorAlpha = $('#cardBackgroundColorAlpha').val();

    // Get the new padding, width, and height values for the card, adding 'px' if a value exists
    const newCardPadding = $('#cardPadding').val() ? $('#cardPadding').val() + 'px' : '';
    const newCardWidth = $('#cardWidth').val() ? $('#cardWidth').val() + 'px' : '';
    const newCardHeight = $('#cardHeight').val() ? $('#cardHeight').val() + 'px' : '';
    
    // Get the new border properties (width, radius, style, and color)
    const newCardBorderWidth = $('#cardBorderWidth').val() ? $('#cardBorderWidth').val() + 'px' : '';
    const newCardBorderRadius = $('#cardBorderRadius').val() ? $('#cardBorderRadius').val() + 'px' : '';
    const newCardBorderStyle = $('#cardBorderStyle').val();
    const newCardBorderColorHex = $('#cardBorderColor').val();
    const newCardBorderColorAlpha = $('#cardBorderColorAlpha').val();

    // Combine color and alpha values
    // Use a helper function to convert hexadecimal and alpha values into a single RGBA color string
    const newBackgroundColor = hexToRgba(newBackgroundColorHex, newBackgroundColorAlpha);
    const newCardBorderColor = hexToRgba(newCardBorderColorHex, newCardBorderColorAlpha);

    // Apply new styles
    // Apply the new, combined CSS properties directly to the current flashcard element
    $currentFlashcard.css({
      'background-color': newBackgroundColor,
      'padding': newCardPadding,
      'width': newCardWidth,
      'height': newCardHeight,
      'border-width': newCardBorderWidth,
      'border-radius': newCardBorderRadius,
      'border-style': newCardBorderStyle,
      'border-color': newCardBorderColor
    });
    
    // Save the customized card to local storage
    // Get the unique ID of the current flashcard template. 
    // It first tries to get the ID from a 'data-template-id' attribute,
    // and if that's not available, it extracts the ID from the class name.
    const templateId = $currentFlashcard.attr('data-template-id') || $currentFlashcard.get(0).className.match(/flashcard\s([a-z0-9-]+)/)[1];
    // If a valid template ID was found, save the customized card to local storage
    if (templateId) {
      setCustomizedTemplate(templateId, $currentFlashcard);
    } else {
      // If no ID could be determined, log a warning
      console.warn('Could not determine template ID to save changes.');
    }

    // Close the modal
    $('#customizeCardModal').modal('hide');
  });

  // New Event handler for the "Reset to Default" button
  $('#resetCardBtn').on('click', function() {
    // Get the template ID from the flashcard currently in the customization form
    const $customCard = $('#customization-container .flashcard'); 
    // Determine the template's unique ID from either its data-attribute or class name   
    const templateId = $customCard.attr('data-template-id') || $customCard.get(0).className.match(/flashcard\s([a-z0-9-]+)/)[1];
    
    // If a valid template ID is found, proceed with the reset
    if (templateId) {
      // Call the function to reset the customization, reloading the original template
      resetCustomization(templateId);
      // Hide the customization modal after resetting
      $('#customizeCardModal').modal('hide');
    } else {
      // If no template is found, log a warning
      console.warn('No template selected to reset.');
    }
  });

  // Event handler for clicking an element inside a flashcard for customization
  // The selector '.flashcard .element' ensures that clicks on the main card area
  // (the .flashcard div itself) are ignored, and only specific child elements are targeted.
  $('#customization-container').on('click', '.flashcard .element', function() {
    // Store a reference to the element that was clicked
    $currentElement = $(this);
  
    // Get current properties from the selected element
    const currentText = $currentElement.text();
    const currentFontSize = parseInt($currentElement.css('font-size'));

    // Extract the primary font family name, removing quotes and splitting by commas
    const currentFontFamily = $currentElement.css('font-family').replace(/['"]/g, '').split(',')[0];
    
    // Calculate line height as a relative value
    const currentLineHeight = parseFloat($currentElement.css('line-height')) / currentFontSize;
    const currentLetterSpacing = parseInt($currentElement.css('letter-spacing'));

    // Get individual padding and margin values
    const currentPaddingTop = parseInt($currentElement.css('padding-top'));
    const currentPaddingRight = parseInt($currentElement.css('padding-right'));
    const currentPaddingBottom = parseInt($currentElement.css('padding-bottom'));
    const currentPaddingLeft = parseInt($currentElement.css('padding-left'));
    
    const currentMarginTop = parseInt($currentElement.css('margin-top'));
    const currentMarginRight = parseInt($currentElement.css('margin-right'));
    const currentMarginBottom = parseInt($currentElement.css('margin-bottom'));
    const currentMarginLeft = parseInt($currentElement.css('margin-left'));

    const currentColor = $currentElement.css('color');
    const currentBackgroundColor = $currentElement.css('background-color');

    // Populate the modal form with the retrieved values
    $('#textContent').val(currentText);
    $('#fontSize').val(currentFontSize);
    $('#fontFamily').val(currentFontFamily);
    // Populate line height, handling potential NaN results
    $('#lineHeight').val(isNaN(currentLineHeight) ? '' : currentLineHeight.toFixed(1));
    $('#letterSpacing').val(isNaN(currentLetterSpacing) ? '' : currentLetterSpacing);
    
    // Populate the new padding and margin inputs
    $('#paddingTop').val(isNaN(currentPaddingTop) ? '' : currentPaddingTop);
    $('#paddingRight').val(isNaN(currentPaddingRight) ? '' : currentPaddingRight);
    $('#paddingBottom').val(isNaN(currentPaddingBottom) ? '' : currentPaddingBottom);
    $('#paddingLeft').val(isNaN(currentPaddingLeft) ? '' : currentPaddingLeft);

    $('#marginTop').val(isNaN(currentMarginTop) ? '' : currentMarginTop);
    $('#marginRight').val(isNaN(currentMarginRight) ? '' : currentMarginRight);
    $('#marginBottom').val(isNaN(currentMarginBottom) ? '' : currentMarginBottom);
    $('#marginLeft').val(isNaN(currentMarginLeft) ? '' : currentMarginLeft);

    // Convert the current RGBA color values to HEX and Alpha for the form inputs
    const { hex: textColorHex, alpha: textColorAlpha } = rgbaToHex(currentColor);
    $('#textColor').val(textColorHex);
    $('#textColorAlpha').val(textColorAlpha);

    // Handle Background Color and Alpha
    const { hex: bgColorHex, alpha: bgColorAlpha } = rgbaToHex(currentBackgroundColor);
    $('#backgroundColor').val(bgColorHex);
    $('#backgroundColorAlpha').val(bgColorAlpha);
    
    // Check and set the radio buttons for text alignment
    const currentTextAlign = $currentElement.css('text-align');
    $(`input[name="textAlign"][value="${currentTextAlign}"]`).prop('checked', true);

    // Check and set the checkboxes for font style and decoration
    const currentFontWeight = $currentElement.css('font-weight');
    $('#fontWeightBold').prop('checked', currentFontWeight === '700' || currentFontWeight === 'bold');

    const currentFontStyle = $currentElement.css('font-style');
    $('#fontStyleItalic').prop('checked', currentFontStyle === 'italic');

    const currentTextDecoration = $currentElement.css('text-decoration');
    $('#textDecorationUnderline').prop('checked', currentTextDecoration.includes('underline'));

    const modal = new bootstrap.Modal(document.getElementById('customizeModal'));
    modal.show(); // Show the modal to the user
  });

  // Event handler for the Apply button in the modal
  $('#applyChangesBtn').on('click', function() {
    // If no element is currently selected for customization, stop the function
    if (!$currentElement) return;

    // Load and Apply Font
    const newFontName = $('#fontFamily').val().trim();
    if (newFontName) {
      const fontUrl = `https://fonts.googleapis.com/css2?family=${newFontName.replace(/\s/g, '+')}&display=swap`;
      
      // Check if the font has already been loaded to prevent duplicates
      if ($(`link[href*="${encodeURIComponent(newFontName)}"]`).length === 0) {
        // If not, create and append a new stylesheet link to the head of the document
        $('<link>', {
          rel: 'stylesheet',
          href: fontUrl
        }).appendTo('head');
      }
    }

    // Update the corresponding element inside the #customization-container
    // Get new values from the form
    const newText = $('#textContent').val();
    const newFontSize = $('#fontSize').val() ? $('#fontSize').val() + 'px' : '';
    const newFontFamily = newFontName;
    const newLineHeight = $('#lineHeight').val() ? $('#lineHeight').val() + 'em' : '';
    const newLetterSpacing = $('#letterSpacing').val() ? $('#letterSpacing').val() + 'px' : '';
    const newTextAlign = $('input[name="textAlign"]:checked').val();
    const isBold = $('#fontWeightBold').is(':checked');
    const isItalic = $('#fontStyleItalic').is(':checked');
    const isUnderline = $('#textDecorationUnderline').is(':checked');
    
    // Get new padding and margin values from the four inputs
    const newPaddingTop = $('#paddingTop').val() ? $('#paddingTop').val() + 'px' : '';
    const newPaddingRight = $('#paddingRight').val() ? $('#paddingRight').val() + 'px' : '';
    const newPaddingBottom = $('#paddingBottom').val() ? $('#paddingBottom').val() + 'px' : '';
    const newPaddingLeft = $('#paddingLeft').val() ? $('#paddingLeft').val() + 'px' : '';
    
    const newMarginTop = $('#marginTop').val() ? $('#marginTop').val() + 'px' : '';
    const newMarginRight = $('#marginRight').val() ? $('#marginRight').val() + 'px' : '';
    const newMarginBottom = $('#marginBottom').val() ? $('#marginBottom').val() + 'px' : '';
    const newMarginLeft = $('#marginLeft').val() ? $('#marginLeft').val() + 'px' : '';
    
    // Get color and alpha values and combine them into rgba strings
    const newTextColorHex = $('#textColor').val();
    const newTextColorAlpha = $('#textColorAlpha').val();
    const newTextColor = hexToRgba(newTextColorHex, newTextColorAlpha);

    const newBackgroundColorHex = $('#backgroundColor').val();
    const newBackgroundColorAlpha = $('#backgroundColorAlpha').val();
    const newBackgroundColor = hexToRgba(newBackgroundColorHex, newBackgroundColorAlpha);
    
    // Apply New Styles to the Current Element
    $currentElement.text(newText); // Update the text content of the element
    
    // Apply all the new CSS properties at once
    $currentElement.css({
      'font-size': newFontSize,
      'font-family': `'${newFontFamily}', sans-serif`,
      'line-height': newLineHeight,
      'letter-spacing': newLetterSpacing,
      'text-align': newTextAlign,
      'font-weight': isBold ? 'bold' : 'normal',
      'font-style': isItalic ? 'italic' : 'normal',
      'text-decoration': isUnderline ? 'underline' : 'none',
      'padding-top': newPaddingTop,
      'padding-right': newPaddingRight,
      'padding-bottom': newPaddingBottom,
      'padding-left': newPaddingLeft,
      'margin-top': newMarginTop,
      'margin-right': newMarginRight,
      'margin-bottom': newMarginBottom,
      'margin-left': newMarginLeft,
      'color': newTextColor,
      'background-color': newBackgroundColor
    });

    // Save to Local Storage and Close Modal
    // Find the parent flashcard element to get its template ID
    const $customCard = $currentElement.closest('.flashcard');
    const templateId = $customCard.attr('data-template-id') || $customCard.get(0).className.match(/flashcard\s([a-z0-9-]+)/)[1];

    // If a valid template ID is found, save the entire customized flashcard to local storage
    if (templateId) {
      setCustomizedTemplate(templateId, $customCard);
    } else {
      // If no ID can be found, log a warning
      console.warn('Could not determine template ID to save changes.');
    }

    // Close the customization modal
    $('#customizeModal').modal('hide');
  });

  // Event handler for the reset button
  $('#resetCustomizationBtn').on('click', function() {
    // Find the flashcard element within the customization area
    const $customCard = $('#customization-container .flashcard');

    // If no flashcard is found, log a warning and stop the function
    if ($customCard.length === 0) {
      console.warn('No flashcard found in the customization form to reset.');
      return;
    }
    
    // Extract the template's unique ID from its data-attribute or class name
    const templateId = $customCard.attr('data-template-id') || $customCard.get(0).className.match(/flashcard\s([a-z0-9-]+)/)[1];
    
    // If a template ID is successfully determined, call the reset function
    if (templateId) {
      resetCustomization(templateId);
    } else {
      // If no ID is found, log an error
      console.error('Could not determine template ID to reset.');
    }
  });

  // Event listener for the Generate button
  $('#generateFlashcardsBtn').on('click', function() {
    // This button will now only trigger the accordion to show/hide.
    // The lazy loading logic is handled by the accordion's event listener below.
  });

  // Listener for the Bootstrap accordion 'shown' event
  $('#previewAndDownloadCollapse').on('shown.bs.collapse', function() {
      // Check if the flashcards have already been generated to prevent re-generation.
      // We use a data attribute on the container as a flag.
      if ($(this).data('flashcards-generated')) {
          return; // Exit if cards are already there
      }

      // Call the function to generate the flashcards
      generateFlashcards();

      // Set the flag to true to indicate the cards have been generated
      $(this).data('flashcards-generated', true);
  });

  // Event listener to show the modal and populate the dropdown
  // Attaches a click event to all '.flashcard' elements inside the preview container.
  $('#preview-container').on('click', '.flashcard', function() {
    // Store a reference to the clicked flashcard in a global variable.
    $selectedFlashcard = $(this);
    // Populate the filename dropdown in the modal with data from the clicked flashcard.
    populateFilenameDropdown($selectedFlashcard);
    // Create and show the download modal.
    const downloadModal = new bootstrap.Modal(document.getElementById('downloadModal'));
    downloadModal.show();
  });

  // Enable/disable custom scale slider
  // Listens for changes on the scaling radio buttons.
  $('input[name="scaling"]').on('change', function() {
    // If the 'Custom Scale' option is checked, enable the slider.
    if ($('#scalingCustom').is(':checked')) {
      $('#customScaleSlider').prop('disabled', false);
    } else {
      // Otherwise, disable the slider.
      $('#customScaleSlider').prop('disabled', true);
    }
  });

  // Show/hide JPEG quality input
  // Listens for changes on the file type radio buttons.
  $('input[name="fileType"]').on('change', function() {
    // If 'JPEG' is checked, show the quality input section.
    if ($('#fileTypeJpeg').is(':checked')) {
      $('#qualitySection').show();
    } else {
      // Otherwise, hide the quality input section.
      $('#qualitySection').hide();
    }
  });

  // Display current slider values dynamically
  // When the custom scale slider is moved, update the displayed value next to it
  $('#customScaleSlider').on('input', function() {
    $('#scaleValue').text($(this).val() + 'x');
  });
  
  // When the JPEG quality slider is moved, update the displayed value next to it
  $('#jpegQualitySlider').on('input', function() {
    $('#qualityValue').text($(this).val());
  });

  // Single Flashcard Download Function 
  // Event handler for the "Download Single" button
  $('#downloadSingleBtn').on('click', function() {
    // Check if a flashcard is currently selected for download
    if (!$selectedFlashcard) {
      alert('Please select a flashcard first.');
      return;
    }

    // Get download options from the form
    const filename = $('#fileNameSelect').val() || 'flashcard';
    const fileType = $('input[name="fileType"]:checked').val();
    const scaling = $('input[name="scaling"]:checked').val();
    const quality = parseFloat($('#jpegQualitySlider').val()) || 0.9;
    let scaleFactor = 1;
    
    // 1. Store and remove original transform
    // Temporarily remove the CSS transform to get the true element size for html2canvas
    const originalTransform = $selectedFlashcard.css('transform');
    $selectedFlashcard.css('transform', 'none');

    // Determine the scaling factor based on user input
    if (scaling === 'custom') {
      scaleFactor = parseFloat($('#customScaleSlider').val()) || 2;
    } else {
      // If not custom, set scale to 1 (original size)
      scaleFactor = 1; 
    }
    
    // Set up the html2canvas options
    const html2canvasOptions = {
      scale: scaleFactor,
      allowTaint: true, // Allows capturing content from the same origin but with different protocols
      useCORS: true // Enables cross-origin image loading
    };
    
    // Conditionally set the background color to null for PNGs to ensure transparency
    if (fileType === 'png') {
      html2canvasOptions.backgroundColor = null;
    }

    // Use html2canvas to render the selected flashcard to a canvas element
    html2canvas($selectedFlashcard[0], html2canvasOptions).then(canvas => {
      let image;
      // Generate the image data URL based on the file type and quality
      if (fileType === 'jpeg') {
        image = canvas.toDataURL(`image/${fileType}`, quality);
      } else {
        // PNGs do not use a quality setting
        image = canvas.toDataURL(`image/${fileType}`);
      }

      // Create a temporary link element to trigger the download
      const link = document.createElement('a');
      link.download = `${filename}.${fileType}`;
      link.href = image;
      link.click();
      
      // 2. Reapply the original transform
      // Restore the flashcard's original CSS transform after the download is initiated    
      $selectedFlashcard.css('transform', originalTransform);
    });
  });

  // --- Bulk Flashcard Download Function ---
  $('#downloadBulkBtn').on('click', async function() {
      // Basic setup and validation
      const $flashcards = $('#preview-container').find('.flashcard');
      if ($flashcards.length === 0) {
          alert('No flashcards to download.');
          return;
      }

      // Reset state and show the modal
      isDownloadCancelled = false;
      $('#progressModal').modal('show');
      $('#cancelMessage').hide();
      $('#cancelDownloadBtn').prop('disabled', false);

      // Reset the progress bar for the new download
      $('.progress-bar').css('width', '0%').attr('aria-valuenow', '0');
      $('#progressInfo').text(`0 of ${$flashcards.length} flashcards processed.`);

      $(this).prop('disabled', true); // Disable the main button

      const fileType = $('input[name="fileType"]:checked').val();
      const scaling = $('input[name="scaling"]:checked').val();
      const quality = parseFloat($('#jpegQualitySlider').val()) || 0.9;
      let scaleFactor = (scaling === 'custom') ? parseFloat($('#customScaleSlider').val()) || 2 : 1;

      const zip = new JSZip();
      const html2canvasOptions = {
          scale: scaleFactor,
          allowTaint: true,
          useCORS: true,
          backgroundColor: (fileType === 'png') ? null : undefined,
      };

      // Sequential processing with a loop
      for (let i = 0; i < $flashcards.length; i++) {
          // Check the cancellation flag at the start of each loop iteration
          if (isDownloadCancelled) {
              console.log("Download cancelled by user.");
              break; // Exit the loop
          }

          const $card = $($flashcards[i]);
          const originalTransform = $card.css('transform');
          $card.css('transform', 'none');
          let canvas;

          // Update progress in the modal
          const progress = ((i + 1) / $flashcards.length) * 100;
          $('#progressInfo').text(`${i + 1} of ${$flashcards.length} flashcards processed.`);
          $('.progress-bar').css('width', progress + '%').attr('aria-valuenow', progress);

          try {
              canvas = await html2canvas($card[0], html2canvasOptions);
              let dataUrl;
              if (fileType === 'jpeg') {
                  dataUrl = canvas.toDataURL(`image/${fileType}`, quality).split(';base64,')[1];
              } else {
                  dataUrl = canvas.toDataURL(`image/${fileType}`).split(';base64,')[1];
              }

              zip.file(`flashcard_${i + 1}.${fileType}`, dataUrl, {
                  base64: true
              });

          } catch (error) {
              console.error('Error generating flashcard image:', error);
              if (canvas) {
                  canvas.remove();
                  canvas = null;
              }
              continue; // Continue to the next card
          } finally {
              $card.css('transform', originalTransform);
              if (canvas) {
                  canvas.remove();
                  canvas = null;
              }
          }
      }

      // After the loop, check if it was cancelled
      if (!isDownloadCancelled) {
          // Generate and download the ZIP file
          try {
              const content = await zip.generateAsync({
                  type: "blob"
              });
              const link = document.createElement('a');
              link.download = `flashcards_bulk.zip`;
              link.href = URL.createObjectURL(content);
              link.click();

              // Clean up the temporary URL
              URL.revokeObjectURL(link.href);
              link.remove();
          } catch (error) {
              console.error('Error generating ZIP file:', error);
              alert('Failed to create the ZIP file.');
          }
      }

      // Final cleanup and button state reset
      $('#progressModal').modal('hide');
      $(this).prop('disabled', false); // Enable the main button
  });

  // Event listener for the "Cancel" button
  $('#cancelDownloadBtn').on('click', function() {
      isDownloadCancelled = true;
      $(this).prop('disabled', true); // Disable the cancel button
      $('#cancelMessage').show(); // Show a cancellation message
  });

});

// Window Resize Event Listener
// This listener ensures that all flashcards are properly scaled whenever the browser window is resized.
$(window).on('resize', function() {
  // Get the first flashcard template option and its flashcard element  
  let $container = $('.template-option');
  let $flashcard = $container.find('.flashcard');
  // Scale the template option's flashcard to fit its container  
  fitIntoContainer($flashcard, $container);

  // Get the main customization wrapper and its flashcard element  
  $container = $('.flashcard-wrapper');
  $flashcard = $('#customization-container').find('.flashcard');
  // Scale the customization flashcard to fit its container  
  fitIntoContainer($flashcard, $container);
});