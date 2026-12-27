import { answerQuestion } from '../src/services/stayAssistant.js';
import { money } from '../src/data.js';

// Provider interface: recommend({question, properties}) returns listing IDs.
// The caller resolves IDs against its own listing data before showing results.
export function createOpenAIProvider({apiKey = process.env.OPENAI_API_KEY, model = process.env.OPENAI_MODEL || 'gpt-4.1-mini', fetchImpl = fetch} = {}) {
  return {
    async recommend({question, properties}) {
      if (!apiKey) throw new Error('AI provider is not configured.');
      if (!question?.trim() || !properties.length) return [];
      const listings = properties.map(p => ({
        id:p.id, name:p.name, type:p.type, city:p.city, area:p.area, college:p.college,
        price:p.price, distance:p.distance, amenities:p.amenities, rating:p.rating
      }));
      const response = await fetchImpl('https://api.openai.com/v1/responses', {
        method:'POST',
        headers:{'Content-Type':'application/json', Authorization:'Bearer ' + apiKey},
        body:JSON.stringify({
          model, store:false,
          instructions:'Rank only the supplied student accommodation listings for the question. Return matching listing IDs only. Return an empty list if none match.',
          input:JSON.stringify({question, listings}),
          text:{format:{type:'json_schema', name:'listing_selection', strict:true, schema:{
            type:'object', properties:{ids:{type:'array', items:{type:'string'}}}, required:['ids'], additionalProperties:false
          }}}
        }),
        signal:AbortSignal.timeout(30000)
      });
      if (!response.ok) throw new Error('AI provider request failed (' + response.status + ').');
      const body = await response.json();
      const text = (body.output || []).flatMap(item => item.content || []).find(item => item.type === 'output_text')?.text;
      const ids = JSON.parse(text || '{}').ids;
      if (!Array.isArray(ids)) throw new Error('AI provider returned an invalid response.');
      const allowed = new Set(properties.map(p => p.id));
      return [...new Set(ids.filter(id => allowed.has(id)))].slice(0,3);
    }
  };
}
export async function recommendWithProvider({question, properties, profile = {}, compare = []}, provider) {
  if (!provider) return answerQuestion(question, {properties, profile, compare});
  const ids = await provider.recommend({question, properties});
  const matches = ids.map(id => properties.find(p => p.id === id)).filter(Boolean);
  return matches.length ? {
    text:'Matching listings from the current catalogue.',
    actions:matches.map(p => ({label:p.name + ' · ' + money(p.price) + '/mo', to:'/property/' + p.id}))
  } : {text:'No matching listings were found.'};
}
