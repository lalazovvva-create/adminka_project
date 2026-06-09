from rest_framework import viewsets, status
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.decorators import login_required
from django.shortcuts import render, redirect
from .models import Genre, Movie
from .serializers import GenreSerializer, MovieSerializer
import os


def login_view(request):
    error = None

    if request.method == "POST":
        username = request.POST["username"]
        password = request.POST["password"]

        user = authenticate(request, username=username, password=password)

        print("AUTH USER:", user)

        if user is not None:
            login(request, user)
            return redirect("/")
        else:
            error = "Invalid username or password"

    return render(request, "login.html", {"error": error})


def logout_view(request):
    logout(request)
    return redirect("/login/")


@login_required
def index(request):
    return render(
        request,
        "index.html"
    )


class GenreViewSet(viewsets.ModelViewSet):

    queryset = Genre.objects.all()
    serializer_class = GenreSerializer
    permission_classes = [IsAuthenticated]

    def destroy(self, request, *args, **kwargs):

        genre = self.get_object()

        if genre.movie_set.exists():

            return Response(
                {"error": "Genre has movies"},
                status=status.HTTP_400_BAD_REQUEST
            )

        return super().destroy(
            request,
            *args,
            **kwargs
        )


class MovieViewSet(viewsets.ModelViewSet):

    queryset = Movie.objects.all()
    serializer_class = MovieSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):

        queryset = Movie.objects.all()

        title = self.request.GET.get("title")

        if title:
            queryset = queryset.filter(
                title__icontains=title
            )

        genre = self.request.GET.get("genre")

        if genre:
            queryset = queryset.filter(
                genre_id=genre
            )

        year_from = self.request.GET.get("year_from")

        if year_from:
            queryset = queryset.filter(
                release_year__gte=year_from
            )

        year_to = self.request.GET.get("year_to")

        if year_to:
            queryset = queryset.filter(
                release_year__lte=year_to
            )

        return queryset

    def perform_destroy(self, instance):

        if instance.poster:
            if os.path.exists(
                    instance.poster.path
            ):
                os.remove(
                    instance.poster.path
                )

        if instance.trailer:
            if os.path.exists(
                    instance.trailer.path
            ):
                os.remove(
                    instance.trailer.path
                )

        instance.delete()