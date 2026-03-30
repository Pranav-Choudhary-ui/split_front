import { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import GroupService from '../services/GroupService';
import UserService from '../services/UserService';
import GroupCard from '../components/groups/GroupCard';
import GroupForm from '../components/groups/GroupForm';
import Modal from '../components/common/Modal';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import toast from 'react-hot-toast';

export default function GroupsPage() {
  const { user } = useAuth();
  const [groups, setGroups] = useState([]);
  const [favGroups, setFavGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [filter, setFilter] = useState('all');

  const loadGroups = useCallback(async () => {
    try {
      const [groupResult, userResult] = await Promise.allSettled([
        GroupService.findUserGroups(user.userId),
        user.userId ? UserService.viewUser(user.userId) : Promise.resolve({ user: {} }),
      ]);

      if (groupResult.status === 'rejected') {
        throw groupResult.reason;
      }

      setGroups(groupResult.value.groups || []);

      if (userResult.status === 'fulfilled') {
        setFavGroups(userResult.value.user?.favGroup || []);
      } else {
        setFavGroups([]);
      }
    } catch (err) {
      toast.error(err?.message || 'Failed to load groups');
    } finally {
      setLoading(false);
    }
  }, [user.userId]);

  useEffect(() => {
    loadGroups();
  }, [loadGroups]);

  const handleCreate = async (formData) => {
    setFormLoading(true);
    try {
      // Ensure the creator is a member
      const members = formData.groupMembers.includes(user.emailId)
        ? formData.groupMembers
        : [user.emailId, ...formData.groupMembers];

      await GroupService.createGroup({
        ...formData,
        groupOwner: user.emailId,
        groupMembers: members,
      });
      toast.success('Group created!');
      setShowForm(false);
      loadGroups();
    } catch (err) {
      toast.error(err.message || 'Failed to create group');
    } finally {
      setFormLoading(false);
    }
  };

  const toggleFavourite = async (groupId) => {
    try {
      if (favGroups.includes(groupId)) {
        await GroupService.removeFavourite(user.emailId, groupId);
        setFavGroups((prev) => prev.filter((id) => id !== groupId));
        toast.success('Removed from favourites');
      } else {
        await GroupService.makeFavourite(user.emailId, groupId);
        setFavGroups((prev) => [...prev, groupId]);
        toast.success('Added to favourites');
      }
    } catch (err) {
      toast.error(err.message || 'Action failed');
    }
  };

  const filteredGroups =
    filter === 'favourites'
      ? groups.filter((g) => favGroups.includes(g._id))
      : groups;

  if (loading) return <LoadingSpinner className="mt-20" size="lg" />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Groups</h1>
        <button onClick={() => setShowForm(true)} className="btn-primary">
          + New Group
        </button>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2">
        {['all', 'favourites'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
              filter === f
                ? 'bg-primary-100 text-primary-700'
                : 'bg-white text-gray-600 hover:bg-gray-100'
            }`}
          >
            {f === 'all' ? 'All Groups' : 'Favourites'}
          </button>
        ))}
      </div>

      {filteredGroups.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredGroups.map((group) => (
            <GroupCard
              key={group._id}
              group={group}
              isFav={favGroups.includes(group._id)}
              onToggleFav={toggleFavourite}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          title={filter === 'favourites' ? 'No favourite groups' : 'No groups yet'}
          description={
            filter === 'favourites'
              ? 'Star a group to add it to favourites'
              : 'Create a group and start splitting expenses with friends'
          }
          action={
            filter === 'all' && (
              <button onClick={() => setShowForm(true)} className="btn-primary">
                Create Group
              </button>
            )
          }
        />
      )}

      <Modal isOpen={showForm} onClose={() => setShowForm(false)} title="Create New Group">
        <GroupForm onSubmit={handleCreate} loading={formLoading} />
      </Modal>
    </div>
  );
}
