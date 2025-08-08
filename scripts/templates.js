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

// templates in json array
const flashcardTemplates = [
  {
    title: 'Basic Card',
    style: `
      .flashcard.basic-card {
        background-color: #f0f0f0;
        border: 1px solid #ccc;
        color: #333;
      }
      .flashcard.basic-card .element.title {
        font-weight: bold;
        font-size: 1.2rem;
      }
    `,
    design: `
      <div class="flashcard basic-card">
        <div class="element title" data-key="title">Front of Card</div>
        <div class="element content" data-key="content">This is a simple flashcard.</div>
      </div>
    `
  },
  {
    title: 'QA Card',
    style: `
      .flashcard.qa-card {
        background-color: #43A047;
        width: 900px;
        height: 1600px;
        padding: 80px 60px;
      }
      .flashcard.qa-card .element.topic {     
        font-family: "Anek Tamil", sans-serif;
        color: #F6F6E966;
        font-size: 34px;
        line-height: 1.4;
        margin-bottom: 40px;
      }
      .flashcard.qa-card .element.question {
        font-family: "Anek Tamil", sans-serif;
        color: #F6F6E9FF;
        font-size: 55px;
        line-height: 1.75;
        text-align: start;
        min-height: 90vmin;
        margin-bottom: 40px;
      }
      .flashcard.qa-card .element.answer {
        font-family: "Anek Tamil", sans-serif;
        color: #F6F6E9FF;
        font-size: 55px;
        font-weight: bold;
        line-height: 1.75;
        text-align: center;
      }
    `,
    design: `
      <div class="flashcard qa-card">
        <div class="element topic" data-key="topic">Unit/Topic Name</div>
        <div class="d-flex flex-column">
          <div class="element question" data-key="question">This a sample Question?</div>
          <div class="element answer" data-key="answer">The standard markup language for documents.</div>
        </div>
      </div>
    `
  }
];
  
  // {
  //   title: 'Image Card',
  //   style: `
  //     .flashcard.image-card {
  //       background-color: #333;
  //       color: #fff;
  //       text-align: center;
  //     }
  //     .flashcard.image-card .element.image-container {
  //       width: 100%;
  //       height: 150px;
  //       background-position: center;
  //       background-size: cover;
  //     }
  //     .flashcard.image-card .element.caption {
  //       font-size: 0.9rem;
  //       padding: 10px;
  //     }
  //   `,
  //   design: `
  //     <div class="flashcard image-card">
  //       <div class="element image-container" style="background-image: url('https://via.placeholder.com/150');"></div>
  //       <div class="element caption">A placeholder image.</div>
  //     </div>
  //   `
  // }
