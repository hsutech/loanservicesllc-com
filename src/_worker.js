export default {
  fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname === 'www.loanservicesllc.com') {
      url.protocol = 'https:';
      url.hostname = 'loanservicesllc.com';
      url.port = '';
      return Response.redirect(url.href, 301);
    }
    return env.ASSETS.fetch(request);
  },
};
