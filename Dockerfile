FROM node:24

RUN apt update && \
    apt install -y vim tmux nginx git && \
    rm -rf /var/lib/apt/lists/*

WORKDIR /usr/src/app

COPY . ./

RUN cd ./3dparty/cesium-img-selector && \
    yarn && yarn build

# Google Analytics ID, for the public site only. Empty means no analytics.
ARG VITE_GA_ID=
ENV VITE_GA_ID=$VITE_GA_ID

# Cesium ion token, for the public site only. Empty means Cesium's default token.
ARG VITE_CESIUM_ION_TOKEN=
ENV VITE_CESIUM_ION_TOKEN=$VITE_CESIUM_ION_TOKEN

RUN cd /usr/src/app && \
    yarn && yarn build

COPY docker/default.conf /etc/nginx/conf.d/default.conf
EXPOSE 80

STOPSIGNAL SIGTERM
CMD ["nginx", "-g", "daemon off;"]
