const offerings = {
  restaurant: { label: 'Menu', detail: 'Put a current menu link near the top of your page.' },
  salon: { label: 'Services', detail: 'List your main services near the top so customers can tell what to book.' },
  home: { label: 'Services', detail: 'List the jobs you take and the areas you serve near the top of your page.' },
  retail: { label: 'Products', detail: 'Show what you sell near the top of your page.' },
  other: { label: 'Services or products', detail: 'Put a short list of what you offer near the top of your page.' },
};

const sample = Object.freeze({
  business: 'restaurant', website: 'social', hours: 'yes', offering: 'no', contact: 'no',
  total: 30, missed: 5, sale: 120, low: 20, high: 40,
});

const dollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0 });
const percent = new Intl.NumberFormat('en-US', { maximumFractionDigits: 20 });

function auditScore(answers) {
  const website = { website: 'yes', social: 'no', none: 'no', unknown: 'unknown' }[answers.website];
  const pageChecks = answers.website === 'none'
    ? ['no', 'no', 'no']
    : [answers.hours, answers.offering, answers.contact];
  const labels = ['Own website', 'Current hours', offerings[answers.business].label, 'Tap-to-call'];
  const checks = [website, ...pageChecks].map((status, index) => ({ label: labels[index], status }));
  const known = checks.filter(({ status }) => status === 'yes').length * 25;
  const unknown = checks.filter(({ status }) => status === 'unknown').length;
  return { checks, known, unknown, possible: known + unknown * 25 };
}

function missedOpportunity({ missed, sale, low, high }) {
  if (missed === 0) {
    return { lowValue: 0, highValue: 0, formula: '0 missed inquiries → $0 in missed sales from those inquiries.' };
  }
  if ([missed, sale, low, high].includes(null)) return null;

  const lowValue = missed * (low / 100) * sale;
  const highValue = missed * (high / 100) * sale;
  const rate = low === high ? `${percent.format(low)}%` : `${percent.format(low)}–${percent.format(high)}%`;
  return {
    lowValue,
    highValue,
    formula: `${missed} missed × ${rate} might buy × ${dollars.format(sale)} per sale`,
  };
}

function recommendations(answers) {
  const fixes = [];
  if (answers.website === 'none') {
    fixes.push('Create a simple page with your phone number, hours, and what you offer. Put a tap-to-call link near the top.');
  } else if (answers.contact === 'no') {
    fixes.push('Add a tap-to-call button near the top of the page customers use. Try it on your phone.');
  }

  if (answers.missed > 0) {
    fixes.push('Set a daily time to return calls and messages. Use a voicemail greeting that says when you’ll respond.');
  }

  if (answers.website !== 'none') {
    if (answers.hours === 'no') fixes.push('Move your current hours near the top and update them when they change.');
    if (answers.offering === 'no') fixes.push(offerings[answers.business].detail);
    if (answers.website === 'social') fixes.push('Make a one-page website so customers can find your contact details without opening a social account.');
    if ([answers.contact, answers.hours, answers.offering].includes('unknown')) {
      fixes.push('Open your page on your phone and check how quickly you can find the call button, hours, and what you offer.');
    }
    if (answers.website === 'unknown') fixes.push('Search for your business and check which page a new customer would find first.');
  }

  if (answers.missed === null) fixes.push('Count missed calls and messages for one week so you can estimate the opportunity using your own numbers.');
  return fixes.slice(0, 3);
}
