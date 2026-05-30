
from django.urls import path
from .views import LatestMatchViewSet, MatchViewSet, MatchAPIView, MatchCreateView, MatchDetailAPIView, UploadSectorGateSubGateData, UploadTicketData, UploadAccredData, MatchesDetailAPIView
 
urlpatterns = [
    path('match', MatchViewSet.as_view(), name='match-upload'),
    path('match/<int:id>', MatchViewSet.as_view(), name='match-detail'),
    path('get-latest-match', LatestMatchViewSet.as_view(), name='get-latest-match'),
    # path('all-matches', MatchesDetailAPIView.as_view(), name='match-detail'),
    # path('<int:id>', MatchAPIView.as_view(), name='match-detail'),
    # path('details', MatchDetailAPIView.as_view(), name='match-detail'),
    # path('create', MatchCreateView.as_view(), name='create-match'),
    path('upload/sector/data', UploadSectorGateSubGateData.as_view(), name='file-upload'),
    path('upload/ticket/data', UploadTicketData.as_view(), name='upload-ticket-data'),
    path('upload/accred/data', UploadAccredData.as_view(), name='upload-accred-data'),
]
