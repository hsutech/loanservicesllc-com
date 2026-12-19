export default function(config) {
  for(const asset of ['assets','robots.txt','_redirects','_worker.js','sitemap.xml']){
    config.addPassthroughCopy({['src/'+asset]:asset});
  }
  for (const family of ['dm-sans','newsreader']){
    const root='node_modules/@fontsource-variable/'+family;
    for(const style of family==='newsreader'?['normal','italic']:['normal']){
      const file=family+'-latin-wght-'+style+'.woff2';
      config.addPassthroughCopy({[root+'/files/'+file]:'assets/'+file});
    }
    config.addPassthroughCopy({[root+'/LICENSE']:'assets/'+family+'-LICENSE.txt'});
  }
  return {dir:{input:'src',output:'dist'},htmlTemplateEngine:false,markdownTemplateEngine:'njk'};
}
