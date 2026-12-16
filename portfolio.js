const studies = {
  sales: {
    question: 'Which iPhone models sold the most units, and which stores generated the most revenue?',
    method: 'I kept the original records in Parquet on HDFS. In PySpark I standardized fields, removed duplicates and checked dates, prices and quantities. I joined the sales fact table to customer, store, product and date dimensions in Hive.',
    check: 'I compared row counts across stages and used quantity times unit price to calculate revenue. The reporting queries break down units sold and revenue separately, so you can compare high volume with high value.',
    file: 'sql/business_queries.sql', label: 'View reporting queries'
  },
  logs: {
    question: 'How can a consumer keep reading application events as they arrive and resume processing after a restart?',
    method: 'I published log messages with the log level as the key on a four-partition Kafka topic. A PySpark Structured Streaming job decodes each key and message, counts the words and prints the result to the console.',
    check: 'I checked partition assignments and lag with four console consumers. The Spark job saves progress in a local checkpoint directory. Moving that checkpoint to durable storage would let another machine recover the job.',
    file: 'consumer.py', label: 'View streaming consumer'
  },
  movies: {
    question: 'How many movies appear in each genre after filtering for ratings above 2?',
    method: 'I staged the two CSV files in Azure Data Lake Storage Gen2. In Azure Data Factory, I filtered ratings, removed duplicate movie IDs, joined the datasets and split the genre lists into individual rows.',
    check: 'The pipeline loaded 20 genre records into Azure SQL. I checked for duplicate genres, missing names and counts below one. A film can appear in multiple genres, so adding those counts would overstate the number of distinct movies.',
    file: 'sql/validation.sql', label: 'View validation queries'
  },
  documents: {
    question: 'How does working with a flat CSV differ from querying search results stored as nested documents?',
    method: 'I wrote two independent PySpark jobs. The first infers a sales schema from a CSV and appends rows to MongoDB Atlas. The second expands each YouTube search result into individual items and filters by channel ID.',
    check: 'I printed the inferred sales schema and inspected the region codes returned for the selected channel. The sales writer uses append mode. Replaying the same file can duplicate rows, so a scheduled version would need a unique record key.',
    file: 'youtube_mongodb.py', label: 'View document query'
  }
};
const dialog = document.querySelector('dialog');
const content = dialog.querySelector('.content');
let opener;
document.querySelectorAll('[data-case]').forEach(button => {
  button.addEventListener('click', () => {
    const card = button.closest('article');
    const data = studies[button.dataset.case];
    opener = button;
    dialog.querySelector('h2').textContent = card.querySelector('h3').textContent;
    dialog.querySelector('.category').textContent = card.querySelector('.category').textContent;
    content.replaceChildren();
    for (const [title,copy] of [['The question',data.question],['How I built it',data.method],['Checks and trade-offs',data.check]]) {
      const heading = document.createElement('h3');
      const body = document.createElement('p');
      heading.textContent = title;
      body.textContent = copy;
      content.append(heading,body);
    }
    const link = dialog.querySelector('a');
    link.href = card.querySelector('a').href + '/blob/main/' + data.file;
    link.querySelector('span').textContent = data.label;
    dialog.showModal();
    dialog.scrollTop = 0;
  });
});
dialog.querySelector('.close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
dialog.addEventListener('close', () => opener?.focus({preventScroll:true}));
const menu = [...document.querySelectorAll('.menu a')];
const sections = menu.map(a => document.querySelector(a.hash));
function highlight() {
  const bottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 3;
  const active = bottom || sections[2].getBoundingClientRect().top <= document.querySelector('header').offsetHeight + 2 ? 2 : sections[1].getBoundingClientRect().top <= window.innerHeight * 0.34 ? 1 : 0;
  menu.forEach((a,i) => {
    if (i === active) a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', highlight, {passive:true});
window.addEventListener('resize', highlight);
highlight();
